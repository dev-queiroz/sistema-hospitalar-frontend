// src/app/dashboard/ia/recorrente/[pacienteId]/page.tsx
'use client';

import { usePaciente } from '@/hooks/usePaciente';
import { useAnalisarRecorrente } from '@/hooks/useIA';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Papeis } from '@/types';
import { RequireRole } from '@/components/RequireRole';
import { formatCPF } from '@/lib/utils';

function isRelatorioRecorrenteResponse(
    obj: any
): obj is { sucesso: boolean; relatorio: string } {
    return obj && typeof obj === 'object' && 'relatorio' in obj && typeof obj.relatorio === 'string';
}

export default function RecorrenteAnalisePage() {
    const params = useParams();
    const router = useRouter();
    const pacienteId = params?.pacienteId as string | undefined;
    const { data: paciente, isLoading: loadingPaciente, isError } = usePaciente(pacienteId!);
    const { mutate: analisar, data: resposta, isPending } = useAnalisarRecorrente();

    // Proteção contra acesso direto sem ID
    if (!pacienteId) {
        return (
            <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
                <div className="min-h-screen flex items-center justify-center bg-background">
                    <Card className="max-w-md border-red-200 bg-red-50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3 text-red-800">
                                <AlertCircle className="h-8 w-8" />
                                ID do paciente não encontrado
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 text-center">
                            <p className="text-red-700">
                                A URL não contém um ID válido de paciente.
                            </p>
                            <Button onClick={() => router.push('/dashboard/ia/recorrente/selecionar')} size="lg">
                                Selecionar Paciente
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </RequireRole>
        );
    }

    // Agora usamos a estrutura real do backend
    const analiseRelatorio = isRelatorioRecorrenteResponse(resposta) && resposta.sucesso ? resposta.relatorio : null;

    const handleAnalisar = () => {
        analisar(pacienteId, {
            onSuccess: () => toast.success('Análise gerada com sucesso!'),
            onError: (err: any) => toast.error(err.message || 'Erro ao gerar análise'),
        });
    };

    if (loadingPaciente) {
        return (
            <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
                <div className="flex items-center justify-center min-h-screen">
                    <LoadingSpinner />
                </div>
            </RequireRole>
        );
    }

    if (isError || !paciente) {
        return (
            <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
                <div className="space-y-8 py-12">
                    <Header title="Paciente não encontrado" />
                    <Card className="max-w-2xl mx-auto border-red-200 bg-red-50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3 text-red-800">
                                <AlertCircle className="h-8 w-8" />
                                Erro ao carregar paciente
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-6">
                            <p className="text-lg text-red-700">
                                Não foi possível encontrar o paciente com ID: <code className="font-mono bg-red-100 px-2 py-1 rounded">{pacienteId}</code>
                            </p>
                            <Link href="/dashboard/ia/recorrente/selecionar">
                                <Button size="lg">Voltar e selecionar outro paciente</Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>
            </RequireRole>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
            <div className="space-y-8 py-8 max-w-5xl mx-auto">
                <Header
                    title="Análise de Recorrência"
                    description={`Paciente: ${paciente.nome}`}
                    actionLabel="Voltar"
                    actionHref="/dashboard/ia/recorrente/selecionar"
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl">Análise de Atendimentos Recorrentes</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-8">
                        {/* Informações do paciente */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-muted/30 rounded-lg">
                            <div>
                                <p className="text-sm text-muted-foreground">Nome</p>
                                <p className="text-lg font-semibold">{paciente.nome}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">CPF</p>
                                <p className="text-lg font-mono">{formatCPF(paciente.cpf)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">Telefone</p>
                                <p className="text-lg">{paciente.telefone || '—'}</p>
                            </div>
                        </div>

                        {/* Botão para gerar análise */}
                        <div className="text-center">
                            <Button
                                onClick={handleAnalisar}
                                disabled={isPending}
                                size="lg"
                                className="px-16"
                            >
                                {isPending ? 'Analisando...' : 'Gerar Análise Recorrente'}
                            </Button>
                        </div>

                        {/* Relatório gerado */}
                        {analiseRelatorio && (
                            <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-200 shadow-lg">
                                <CardHeader>
                                    <CardTitle className="text-2xl text-purple-900">
                                        Resultado da Análise de Recorrência
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="prose prose-lg max-w-none">
                                    <div
                                        dangerouslySetInnerHTML={{
                                            __html: analiseRelatorio.replace(/\n/g, '<br/>'),
                                        }}
                                    />
                                </CardContent>
                            </Card>
                        )}
                    </CardContent>
                </Card>
            </div>
        </RequireRole>
    );
}