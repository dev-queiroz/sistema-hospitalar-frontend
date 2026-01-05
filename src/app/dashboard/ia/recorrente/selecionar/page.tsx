// src/app/dashboard/ia/recorrente/selecionar/page.tsx
'use client';

import { usePacientes } from '@/hooks/usePaciente';
import { Header } from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatCPF } from '@/lib/utils';
import { RequireRole } from '@/components/RequireRole';
import { Papeis } from '@/types';
import { Users, Search } from 'lucide-react';
import { useState } from 'react';

export default function SelecionarPacienteRecorrentePage() {
    const { data: pacientes, isLoading } = usePacientes();
    const [busca, setBusca] = useState('');

    const pacientesFiltrados = pacientes?.filter(p =>
        p.nome.toLowerCase().includes(busca.toLowerCase()) ||
        p.cpf.includes(busca.replace(/\D/g, ''))
    );

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL, Papeis.MEDICO]}>
            <div className="space-y-8 pb-12">
                <Header
                    title="Análise de Paciente Recorrente"
                    description="Selecione o paciente para gerar a análise de recorrência"
                    actionLabel="Voltar"
                    actionHref="/dashboard/ia"
                />

                <div className="max-w-2xl mx-auto">
                    <div className="relative mb-8">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="Buscar por nome ou CPF..."
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                            className="pl-12 h-14 text-lg"
                        />
                    </div>

                    {isLoading ? (
                        <div className="grid gap-4">
                            {[...Array(6)].map((_, i) => (
                                <Card key={i} className="animate-pulse">
                                    <CardContent className="p-6">
                                        <div className="h-8 bg-muted rounded w-3/4 mb-2" />
                                        <div className="h-4 bg-muted rounded w-1/2" />
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {pacientesFiltrados && pacientesFiltrados.length > 0 ? (
                                pacientesFiltrados.map((paciente) => (
                                    <Link
                                        key={paciente.id}
                                        href={`/dashboard/ia/recorrente/${paciente.id}`}
                                    >
                                        <Card className="hover:shadow-lg hover:border-blue-300 transition-all duration-200 cursor-pointer group">
                                            <CardContent className="p-6 flex items-center justify-between">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                                        <Users className="h-8 w-8 text-blue-600" />
                                                    </div>
                                                    <div>
                                                        <CardTitle className="text-xl text-foreground group-hover:text-blue-700">
                                                            {paciente.nome}
                                                        </CardTitle>
                                                        <p className="text-sm text-muted-foreground mt-1">
                                                            CPF: <span className="font-mono">{formatCPF(paciente.cpf)}</span>
                                                            {paciente.telefone && ` • Tel: ${paciente.telefone}`}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button variant="outline" size="sm">
                                                    Analisar Recorrência
                                                </Button>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                ))
                            ) : (
                                <Card className="text-center py-12">
                                    <CardContent>
                                        <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                                        <p className="text-lg text-muted-foreground">
                                            {busca ? 'Nenhum paciente encontrado com esta busca' : 'Nenhum paciente cadastrado'}
                                        </p>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </RequireRole>
    );
}