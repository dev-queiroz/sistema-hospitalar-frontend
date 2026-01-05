// src/app/dashboard/prontuarios/[id]/editar/page.tsx
'use client';

import {zodResolver} from '@hookform/resolvers/zod';
import {useForm} from 'react-hook-form';
import {z} from 'zod';
import {useProntuario, useUpdateProntuario} from '@/hooks/useProntuario';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage,} from '@/components/ui/form';
import {Input} from '@/components/ui/input';
import {Textarea} from '@/components/ui/textarea';
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card';
import {Header} from '@/components/Header';
import {UpdateProntuarioSchema} from '@/schemas/prontuario';
import Link from 'next/link';
import {useParams, useRouter} from 'next/navigation';
import {LoadingSpinner} from '@/components/LoadingSpinner';
import {useEffect} from 'react';
import {formatDate} from '@/lib/utils';
import {Papeis} from '@/types';
import {RequireRole} from '@/components/RequireRole';

export default function EditarProntuarioPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: prontuario, isLoading } = useProntuario(id);
    const updateProntuario = useUpdateProntuario();

    const form = useForm<z.infer<typeof UpdateProntuarioSchema>>({
        resolver: zodResolver(UpdateProntuarioSchema),
        defaultValues: {
            descricao: '',
            cid10: '',
        },
    });

    useEffect(() => {
        if (prontuario) {
            form.reset({
                descricao: prontuario.descricao || '',
                cid10: prontuario.cid10 || '',
            });
        }
    }, [prontuario, form]);

    function onSubmit(values: z.infer<typeof UpdateProntuarioSchema>) {
        updateProntuario.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Prontuário atualizado com sucesso!');
                    router.push(`/dashboard/prontuarios/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar prontuário');
                },
            }
        );
    }

    if (isLoading) return <LoadingSpinner />;

    if (!prontuario) {
        return (
            <RequireRole allowedRoles={[Papeis.MEDICO, Papeis.ENFERMEIRO]}>
            <div className="space-y-10 pb-12">
                <Header title="Prontuário não encontrado" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">O registro clínico solicitado não foi encontrado.</p>
                        <Link href="/dashboard/prontuarios">
                            <Button variant="outline" size="lg">Voltar para prontuários</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
            </RequireRole>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.MEDICO, Papeis.ENFERMEIRO]}>
            <div className="space-y-8 pb-12">
                <Header
                    title="Editar Prontuário Clínico"
                    description={`Paciente: ${prontuario.paciente_nome} • Profissional: ${prontuario.profissional_nome} • ${formatDate(prontuario.createdAt)}`}
                    actionLabel="Voltar"
                    actionHref={`/dashboard/prontuarios/${id}`}
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl">Registro Clínico / Evolução</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {/* Informações fixas */}
                        <div className="mb-8 space-y-3 text-sm">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-3 px-4 bg-muted/40 rounded-lg">
                                <div>
                                    <p className="text-muted-foreground">Paciente</p>
                                    <p className="font-medium">{prontuario.paciente_nome}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Profissional Responsável</p>
                                    <p className="font-medium">{prontuario.profissional_nome}</p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">Data do Registro</p>
                                    <p className="font-medium">{formatDate(prontuario.createdAt)}</p>
                                </div>
                            </div>
                            {prontuario.cid10 && (
                                <div>
                                    <p className="text-muted-foreground">CID-10 Atual</p>
                                    <p className="font-medium text-lg font-mono">{prontuario.cid10}</p>
                                </div>
                            )}
                        </div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <FormField
                                    control={form.control}
                                    name="descricao"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Evolução / Descrição Clínica</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Descreva evolução do quadro, exame físico, hipóteses diagnósticas, conduta..."
                                                    className="min-h-80 text-base leading-relaxed resize-none"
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
                                            <FormLabel>CID-10 (Diagnóstico Principal)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Ex: J45.9 ou I10"
                                                    className="font-mono"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="flex justify-end gap-4 pt-8">
                                    <Link href={`/dashboard/prontuarios/${id}`}>
                                        <Button type="button" variant="outline" size="lg">
                                            Cancelar
                                        </Button>
                                    </Link>
                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={updateProntuario.isPending}
                                    >
                                        {updateProntuario.isPending ? 'Salvando...' : 'Salvar Alterações'}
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