"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Account, AccountCreate } from "@/lib/schemas";
import { accountCreateSchema, REGIONS, CONTRACT_CATEGORIES, STATUSES } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "./ui/textarea";

type FormValues = z.infer<typeof accountCreateSchema>;

type AccountFormProps = {
  account?: Account;
  onSubmit: (data: FormValues) => void;
  isSubmitting: boolean;
};

export function AccountForm({ account, onSubmit, isSubmitting }: AccountFormProps) {
  const defaultNewValues: FormValues = {
    name: "",
    accountManager: "",
    region: "Sudeste",
    contractCategory: "SMB",
    renewalDate: new Date().toISOString().split("T")[0],
    status: "Ativo",
    notes: "",
  };

  const form = useForm<FormValues>({
    // @ts-expect-error - This is a known issue with Zod and React Hook Form type inference
    resolver: zodResolver(accountCreateSchema),
    defaultValues: account
      ? {
          ...account,
          renewalDate: account.renewalDate.split("T")[0],
        }
      : defaultNewValues,
  });

  return (
    // @ts-expect-error - This is a known issue with Zod and React Hook Form type inference
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <Card>
        <CardHeader>
          <CardTitle>{account ? "Editar Conta" : "Nova Conta"}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="name">Nome</label>
            <Input id="name" {...form.register("name")} aria-invalid={!!form.formState.errors.name} />
            {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <label htmlFor="accountManager">Gerente da Conta</label>
            <Input id="accountManager" {...form.register("accountManager")} aria-invalid={!!form.formState.errors.accountManager} />
            {form.formState.errors.accountManager && <p className="text-sm text-destructive">{form.formState.errors.accountManager.message}</p>}
          </div>

          <Controller
            name="region"
            control={form.control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="region">Região</label>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="region" aria-invalid={!!form.formState.errors.region}>
                    <SelectValue placeholder="Selecione uma região" />
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.map((region) => <SelectItem key={region} value={region}>{region}</SelectItem>)}
                  </SelectContent>
                </Select>
                {form.formState.errors.region && <p className="text-sm text-destructive">{form.formState.errors.region.message}</p>}
              </div>
            )}
          />

          <Controller
            name="contractCategory"
            control={form.control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="contractCategory">Categoria</label>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="contractCategory" aria-invalid={!!form.formState.errors.contractCategory}>
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONTRACT_CATEGORIES.map((cat) => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                  </SelectContent>
                </Select>
                {form.formState.errors.contractCategory && <p className="text-sm text-destructive">{form.formState.errors.contractCategory.message}</p>}
              </div>
            )}
          />

          <div className="space-y-2">
            <label htmlFor="renewalDate">Data de Renovação</label>
            <Input id="renewalDate" type="date" {...form.register("renewalDate")} aria-invalid={!!form.formState.errors.renewalDate} />
            {form.formState.errors.renewalDate && <p className="text-sm text-destructive">{form.formState.errors.renewalDate.message}</p>}
          </div>

          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <div className="space-y-2">
                <label htmlFor="status">Status</label>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="status" aria-invalid={!!form.formState.errors.status}>
                    <SelectValue placeholder="Selecione um status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
                  </SelectContent>
                </Select>
                {form.formState.errors.status && <p className="text-sm text-destructive">{form.formState.errors.status.message}</p>}
              </div>
            )}
          />

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="notes">Notas</label>
            <Textarea id="notes" {...form.register("notes")} />
          </div>
        </CardContent>
      </Card>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" onClick={() => window.history.back()}>Cancelar</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}