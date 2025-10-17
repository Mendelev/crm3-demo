import { Suspense } from 'react';
import AccountsList from './accounts-list';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AccountsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Contas</h1>
      <Suspense fallback={<Card><CardHeader><CardTitle>Carregando...</CardTitle></CardHeader><CardContent><div className="h-48 w-full"></div></CardContent></Card>}>
        <AccountsList />
      </Suspense>
    </div>
  );
}