'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useConsulta, useUpdateConsulta } from '@/hooks/useConsulta';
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
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdateConsultaSchema } from '@/schemas/consulta';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import { formatDate } from '@/lib/utils';
import { RequireRole } from '@/components/RequireRole';
import { Papeis } from '@/types';

export default function EditarConsultaPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: consulta, isLoading } = useConsulta(id);
    const updateConsulta = useUpdateConsulta();

    const form = useForm<z.infer<typeof UpdateConsultaSchema>>({
        resolver: zodResolver(UpdateConsultaSchema),
        defaultValues: {
            observacoes: '',
            cid10: '',
        },
    });

    useEffect(() => {
        if (consulta) {
            form.reset({
                observacoes: consulta.observacoes || '',
                cid10: consulta.cid10 || '',
            });
        }
    }, [consulta, form]);

    function onSubmit(values: z.infer<typeof UpdateConsultaSchema>) {
        updateConsulta.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Consulta atualizada com sucesso!');
                    router.push(`/dashboard/consultas/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar consulta');
                },
            }
        );
    }

    if (isLoading) return <LoadingSpinner />;
    if (!consulta) {
        return (
            <RequireRole allowedRoles={[Papeis.MEDICO]}>
            <div className="space-y-10 pb-12">
                <Header title="Consulta não encontrada" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">Esta consulta não foi encontrada.</p>
                        <Link href="/dashboard/consultas">
                            <Button variant="outline" size="lg">Voltar para consultas</Button>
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
                    title={`Editar Consulta`}
                    description={`Paciente: ${consulta.paciente_nome} • ${formatDate(consulta.data_consulta)}`}
                    actionLabel="Voltar"
                    actionHref={`/dashboard/consultas/${id}`}
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl">Editar Observações e Diagnóstico</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <FormField
                                    control={form.control}
                                    name="observacoes"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Observações Clínicas</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Descreva sintomas, exame físico, diagnóstico e conduta..."
                                                    className="min-h-64 text-base"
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
                                            <FormLabel>CID-10</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ex: J45.9 - Asma não especificada" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex justify-end gap-4 pt-8">
                                    <Link href={`/dashboard/consultas/${id}`}>
                                        <Button type="button" variant="outline" size="lg">
                                            Cancelar
                                        </Button>
                                    </Link>
                                    <Button type="submit" size="lg" disabled={updateConsulta.isPending}>
                                        {updateConsulta.isPending ? 'Salvando...' : 'Salvar Alterações'}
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