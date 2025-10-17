"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import useSWR, { mutate } from "swr";

import { AccountForm } from "@/components/account-form";
import { getAccount, updateAccount, APIError, getErrorMessage } from "@/lib/api";
import type { AccountUpdate } from "@/lib/schemas";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function EditAccountPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { id } = params;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: account, error, isLoading } = useSWR(`/accounts/${id}`, () => getAccount(id));

  const handleSubmit = async (data: AccountUpdate) => {
    setIsSubmitting(true);
    try {
      await updateAccount(id, data);
      toast.success("Conta atualizada com sucesso!");

      // Revalidate both the single account and the list cache
      mutate(`/accounts/${id}`);
      mutate((key) => typeof key === 'string' && key.startsWith('/accounts?'), undefined, { revalidate: true });

      router.push("/accounts");
    } catch (error) {
      if (error instanceof APIError) {
        toast.error(`Erro ${error.status}`, { description: getErrorMessage(error.details) });
      } else {
        toast.error("Erro Inesperado", { description: "Não foi possível atualizar a conta." });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <Card><CardHeader><CardTitle>Carregando formulário...</CardTitle></CardHeader><CardContent><div className="h-96 w-full"></div></CardContent></Card>;
  if (error) return <p className="text-destructive">Erro ao carregar dados da conta. Por favor, tente novamente.</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Editar Conta</h1>
      {account && (
        <AccountForm
          account={account}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}