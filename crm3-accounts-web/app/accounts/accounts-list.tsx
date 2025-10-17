"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import useSWR, { mutate } from "swr";
import { toast } from "sonner";
import { differenceInDays, parseISO } from "date-fns";

import { listAccounts, getRenewalsKpi, deleteAccount, APIError, getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/status-badge";
import { RenewalBadge } from "@/components/renewal-badge";
import { REGIONS, CONTRACT_CATEGORIES, STATUSES } from "@/lib/schemas";
import { PlusCircle, Trash2, Edit, MoreVertical } from "lucide-react";

export default function AccountsList() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isDeleting, setIsDeleting] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<string | null>(null);

  const buildQueryString = () => new URLSearchParams(searchParams.toString()).toString();

  const { data: kpiData, error: kpiError } = useSWR("/kpis/renewals_30d", getRenewalsKpi);
  const { data: accountsData, error: accountsError, isLoading } = useSWR(`/accounts?${buildQueryString()}`, () => listAccounts(Object.fromEntries(searchParams.entries())));

  const handleFilterChange = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams.toString());
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set("page", "1"); // Reset to first page on filter change
    router.push(`/accounts?${newParams.toString()}`);
  };

  const handleSort = (sortKey: string) => {
    const currentSort = searchParams.get("sort") || "name";
    const newSort = currentSort === sortKey ? `-${sortKey}` : sortKey;
    handleFilterChange("sort", newSort);
  };

  const handleDelete = async () => {
    if (!accountToDelete) return;
    setIsDeleting(true);
    try {
      await deleteAccount(accountToDelete);
      toast.success("Conta excluída com sucesso!");
      mutate(`/accounts?${buildQueryString()}`); // Revalidate data
    } catch (error) {
      if (error instanceof APIError) {
        toast.error("Erro ao excluir", { description: getErrorMessage(error.details) });
      } else {
        toast.error("Ocorreu um erro inesperado ao excluir a conta.");
      }
    } finally {
      setIsDeleting(false);
      setAccountToDelete(null);
    }
  };

  const openDeleteDialog = (id: string) => {
    setAccountToDelete(id);
  };

  const accounts = accountsData?.items ?? [];

  const computedAccounts = accounts.map(acc => {
    const today = new Date();
    const renewalDate = parseISO(acc.renewalDate);
    const daysToRenewal = differenceInDays(renewalDate, today);
    let computedStatus = acc.status;
    if (daysToRenewal < 30 && acc.status === 'Ativo') {
        computedStatus = 'Risco';
    }
    return { ...acc, daysToRenewal, computedStatus };
  });

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Renovações nos Próximos 30 Dias</CardTitle>
        </CardHeader>
        <CardContent>
          {kpiError && <p className="text-destructive">Erro ao carregar KPI.</p>}
          {kpiData ? <p className="text-3xl font-bold">{kpiData.dueIn30Days}</p> : <p>Carregando...</p>}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Filtros</h2>
            <Button asChild>
              <Link href="/accounts/new"><PlusCircle className="mr-2 h-4 w-4" /> Nova Conta</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              placeholder="Buscar por nome ou gerente..."
              defaultValue={searchParams.get("q") || ""}
              onChange={(e) => handleFilterChange("q", e.target.value)}
            />
            <Select onValueChange={(v: string) => handleFilterChange("region", v)} defaultValue={searchParams.get("region") || ""}>
              <SelectTrigger><SelectValue placeholder="Região" /></SelectTrigger>
              <SelectContent><SelectItem value="">Todas</SelectItem>{REGIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
            <Select onValueChange={(v: string) => handleFilterChange("contractCategory", v)} defaultValue={searchParams.get("contractCategory") || ""}>
              <SelectTrigger><SelectValue placeholder="Categoria" /></SelectTrigger>
              <SelectContent><SelectItem value="">Todas</SelectItem>{CONTRACT_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
            <Select onValueChange={(v: string) => handleFilterChange("status", v)} defaultValue={searchParams.get("status") || ""}>
              <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent><SelectItem value="">Todos</SelectItem>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead onClick={() => handleSort("name")} className="cursor-pointer">Nome</TableHead>
                <TableHead>Gerente</TableHead>
                <TableHead onClick={() => handleSort("region")} className="cursor-pointer">Região</TableHead>
                <TableHead onClick={() => handleSort("contractCategory")} className="cursor-pointer">Categoria</TableHead>
                <TableHead onClick={() => handleSort("renewalDate")} className="cursor-pointer">Renovação</TableHead>
                <TableHead onClick={() => handleSort("status")} className="cursor-pointer">Status</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && <TableRow><TableCell colSpan={7} className="text-center">Carregando...</TableCell></TableRow>}
              {accountsError && <TableRow><TableCell colSpan={7} className="text-center text-destructive">Erro ao carregar contas.</TableCell></TableRow>}
              {!isLoading && computedAccounts.length === 0 && <TableRow><TableCell colSpan={7} className="text-center">Nenhuma conta encontrada.</TableCell></TableRow>}
              {computedAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">{account.name}</TableCell>
                  <TableCell>{account.accountManager}</TableCell>
                  <TableCell>{account.region}</TableCell>
                  <TableCell>{account.contractCategory}</TableCell>
                  <TableCell><RenewalBadge renewalDate={account.renewalDate} /></TableCell>
                  <TableCell><StatusBadge status={account.computedStatus} /></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Abrir menu</span>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/accounts/${account.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" /> Editar
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openDeleteDialog(account.id)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={!!accountToDelete} onOpenChange={(open: boolean) => !open && setAccountToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Essa ação não pode ser desfeita. Isso excluirá permanentemente a conta.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting}>
              {isDeleting ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Total de {accountsData?.total || 0} contas.
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => handleFilterChange("page", String(accountsData!.page - 1))}
            disabled={!accountsData || accountsData.page <= 1}
          >
            Anterior
          </Button>
          <span>Página {accountsData?.page} de {accountsData?.pages}</span>
          <Button
            onClick={() => handleFilterChange("page", String(accountsData!.page + 1))}
            disabled={!accountsData || accountsData.page >= accountsData.pages}
          >
            Próxima
          </Button>
        </div>
      </div>
    </div>
  );
}