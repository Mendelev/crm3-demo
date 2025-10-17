"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { mutate } from "swr";

import { AccountForm } from "@/components/account-form";
import { createAccount, APIError, getErrorMessage } from "@/lib/api";
import type { AccountCreate } from "@/lib/schemas";

export default function NewAccountPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: AccountCreate) => {
    setIsSubmitting(true);
    try {
      await createAccount(data);
      toast.success("Conta criada com sucesso!");

      // Revalidate the accounts list cache
      mutate((key) => typeof key === 'string' && key.startsWith('/accounts?'), undefined, { revalidate: true });

      router.push("/accounts");
    } catch (error) {
      if (error instanceof APIError) {
        if (error.status === 409) {
          toast.error("Erro de Conflito", { description: "Já existe uma conta com esses dados." });
        } else if (error.status === 422) {
          toast.error("Dados Inválidos", { description: "Por favor, verifique os campos do formulário." });
        } else {
          toast.error(`Erro ${error.status}`, { description: getErrorMessage(error.details) });
        }
      } else {
        toast.error("Erro Inesperado", { description: "Não foi possível criar a conta." });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Nova Conta</h1>
      <AccountForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
    </div>
  );
}