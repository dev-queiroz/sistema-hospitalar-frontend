// src/app/dashboard/pacientes/page.tsx
'use client';

import { DataTable } from '@/components/DataTable';
import { Header } from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Eye, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { usePacientes, useDeletePaciente } from '@/hooks/usePaciente';
import { toast } from 'sonner';
import { formatCPF, formatTelefone } from '@/lib/utils';
import { Paciente, Papeis } from '@/types';
import { RequireRole } from '@/components/RequireRole';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/hooks/useAuth';

export default function PacientesPage() {
    const { data: user } = useCurrentUser();
    const { data: pacientes, isLoading } = usePacientes();
    const deletePaciente = useDeletePaciente();

    const isEnfermeiro = user?.papel === Papeis.ENFERMEIRO;

    const handleDelete = async (id: string, nome: string) => {
        if (!confirm(`Tem certeza que deseja desativar o paciente ${nome}?`)) return;

        try {
            await deletePaciente.mutateAsync(id);
            toast.success('Paciente desativado com sucesso!');
        } catch {
            toast.error('Erro ao desativar paciente');
        }
    };

    const columns = [
        {
            header: 'Nome',
            accessor: 'nome' as keyof Paciente,
            cell: (item: Paciente) => (
                <div className="font-medium text-foreground">{item.nome}</div>
            ),
        },
        {
            header: 'CPF',
            accessor: (item: Paciente) => formatCPF(item.cpf),
            cell: (item: Paciente) => (
                <span className="font-mono text-sm">{formatCPF(item.cpf)}</span>
            ),
        },
        {
            header: 'CNS',
            accessor: 'cns' as keyof Paciente,
            cell: (item: Paciente) => (
                <span className="font-mono text-sm">{item.cns || '—'}</span>
            ),
        },
        {
            header: 'Telefone',
            accessor: (item: Paciente) => formatTelefone(item.telefone),
        },
        {
            header: 'Grupos de Risco',
            accessor: (item: Paciente) =>
                item.gruposRisco.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                        {item.gruposRisco.map((g) => (
                            <Badge key={g} variant="secondary" className="text-xs">
                                {g.replace(/_/g, ' ')}
                            </Badge>
                        ))}
                    </div>
                ) : (
                    <span className="text-muted-foreground text-sm">Nenhum</span>
                ),
        },
        ...(isEnfermeiro
            ? [
                {
                    header: 'Ações',
                    accessor: (item: Paciente) => (
                        <div className="flex items-center gap-1">
                            <Link href={`/dashboard/pacientes/${item.id}`}>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-9 w-9 hover:bg-blue-100"
                                >
                                    <Eye className="h-4 w-4 text-blue-600" />
                                </Button>
                            </Link>

                            <Link href={`/dashboard/pacientes/${item.id}/editar`}>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-9 w-9 hover:bg-green-100"
                                >
                                    <Edit className="h-4 w-4 text-green-600" />
                                </Button>
                            </Link>

                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(item.id, item.nome)}
                                className="h-9 w-9 hover:bg-red-100"
                            >
                                <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                        </div>
                    ),
                },
            ]
            : []),
    ];

    const totalPacientes = pacientes?.length ?? 0;

    return (
        <RequireRole
            allowedRoles={[
                Papeis.ADMINISTRADOR_PRINCIPAL,
                Papeis.MEDICO,
                Papeis.ENFERMEIRO,
            ]}
        >
            <div className="space-y-10 pb-8">
                <Header
                    title="Pacientes"
                    description="Gerencie todos os pacientes cadastrados no sistema"
                    actionLabel={isEnfermeiro ? 'Novo Paciente' : undefined}
                    actionHref={isEnfermeiro ? '/dashboard/pacientes/criar' : undefined}
                />

                {isLoading ? (
                    <div className="space-y-6">
                        <Skeleton className="h-12 w-full rounded-xl" />
                        <Skeleton className="h-96 w-full rounded-xl" />
                    </div>
                ) : (
                    <div className="rounded-2xl border bg-card shadow-xl overflow-hidden">
                        <div className="border-b bg-muted/40 px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Users className="h-6 w-6 text-blue-600" />
                                <span className="text-lg font-semibold text-foreground">
                                    Total: {totalPacientes} paciente
                                    {totalPacientes !== 1 ? 's' : ''} cadastrado
                                    {totalPacientes !== 1 ? 's' : ''}
                                </span>
                            </div>
                        </div>

                        <DataTable
                            data={pacientes}
                            columns={columns}
                            isLoading={isLoading}
                        />
                    </div>
                )}
            </div>
        </RequireRole>
    );
}
