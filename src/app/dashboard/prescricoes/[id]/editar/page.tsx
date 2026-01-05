// src/app/dashboard/prescricoes/[id]/editar/page.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { usePrescricao, useUpdatePrescricao } from '@/hooks/usePrescricao';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdatePrescricaoSchema } from '@/schemas/prescricao';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import { formatDate } from '@/lib/utils';
import { Papeis } from '@/types';
import { RequireRole } from '@/components/RequireRole';

export default function EditarPrescricaoPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: prescricao, isLoading } = usePrescricao(id);
    const updatePrescricao = useUpdatePrescricao();

    const form = useForm<z.infer<typeof UpdatePrescricaoSchema>>({
        resolver: zodResolver(UpdatePrescricaoSchema),
        defaultValues: {
            detalhesPrescricao: '',
            cid10: '',
        },
    });

    useEffect(() => {
        if (prescricao) {
            form.reset({
                detalhesPrescricao: prescricao.detalhesPrescricao || '',
                cid10: prescricao.cid10 || '',
            });
        }
    }, [prescricao, form]);

    function onSubmit(values: z.infer<typeof UpdatePrescricaoSchema>) {
        updatePrescricao.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Prescrição atualizada com sucesso!');
                    router.push(`/dashboard/prescricoes/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar prescrição');
                },
            }
        );
    }

    if (isLoading) return <LoadingSpinner />;

    if (!prescricao) {
        return (
            <RequireRole allowedRoles={[Papeis.MEDICO]}>
            <div className="space-y-10 pb-12">
                <Header title="Prescrição não encontrada" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">A prescrição solicitada não foi encontrada.</p>
                        <Link href="/dashboard/prescricoes">
                            <Button variant="outline" size="lg">Voltar para prescrições</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
            </RequireRole>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.MEDICO]}>
            <div className="space-y-8 pb-12">
                <Header
                    title="Editar Prescrição"
                    description={`Paciente: ${prescricao.paciente_nome} • Médico: ${prescricao.medico_nome} • ${formatDate(prescricao.data_criacao)}`}
                    actionLabel="Voltar"
                    actionHref={`/dashboard/prescricoes/${id}`}
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl">Prescrição Médica</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {/* Informações fixas */}
                        <div className="mb-8 space-y-3 text-sm">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-3 px-4 bg-muted/40 rounded-lg">
                                <div>
                                    <p className="text-muted-foreground">Paciente</p>
                                    <p className="font-medium">{prescricao.paciente_nome}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Médico Responsável</p>
                                    <p className="font-medium">{prescricao.medico_nome}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Data da Prescrição</p>
                                    <p className="font-medium">{formatDate(prescricao.data_criacao)}</p>
                                </div>
                            </div>
                            {prescricao.cid10 && (
                                <div>
                                    <p className="text-muted-foreground">CID-10 Atual</p>
                                    <p className="font-medium text-lg">{prescricao.cid10}</p>
                                </div>
                            )}
                        </div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <FormField
                                    control={form.control}
                                    name="detalhesPrescricao"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Prescrição Médica</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Ex: Amoxicilina 500mg, 1 cápsula a cada 8 horas por 7 dias. Paracetamol 750mg em caso de febre ou dor."
                                                    className="min-h-72 text-base leading-relaxed resize-none"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="cid10"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>CID-10 (Diagnóstico)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Ex: J45.9 ou A09"
                                                    className="font-mono"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex justify-end gap-4 pt-8">
                                    <Link href={`/dashboard/prescricoes/${id}`}>
                                        <Button type="button" variant="outline" size="lg">
                                            Cancelar
                                        </Button>
                                    </Link>
                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={updatePrescricao.isPending}
                                    >
                                        {updatePrescricao.isPending ? 'Salvando...' : 'Salvar Alterações'}
                                    </Button>
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
            </div>
        </RequireRole>
    );
}