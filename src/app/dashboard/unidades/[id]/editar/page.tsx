// src/app/dashboard/unidades/[id]/editar/page.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useUnidadeSaude, useUpdateUnidade } from '@/hooks/useUnidadeSaude';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdateUnidadeSaudeSchema } from '@/schemas/unidade-saude';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import { formatTelefone } from '@/lib/utils';
import { Papeis, TipoUnidadeSaude } from '@/types';
import { RequireRole } from '@/components/RequireRole';

export default function EditarUnidadePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: unidade, isLoading } = useUnidadeSaude(id);
    const updateUnidade = useUpdateUnidade();

    const form = useForm<z.infer<typeof UpdateUnidadeSaudeSchema>>({
        resolver: zodResolver(UpdateUnidadeSaudeSchema),
        defaultValues: {
            nome: '',
            tipo: TipoUnidadeSaude.HOSPITAL,
            cnes: '',
            telefone: '',
            endereco: {
                logradouro: '',
                numero: '',
                bairro: '',
                cidade: '',
                estado: '',
                cep: '',
            },
        },
    });

    useEffect(() => {
        if (unidade) {
            form.reset({
                nome: unidade.nome || '',
                tipo: unidade.tipo || TipoUnidadeSaude.HOSPITAL,
                cnes: unidade.cnes || '',
                telefone: unidade.telefone || '',
                endereco: {
                    logradouro: unidade.endereco?.logradouro || '',
                    numero: unidade.endereco?.numero || '',
                    bairro: unidade.endereco?.bairro || '',
                    cidade: unidade.endereco?.cidade || '',
                    estado: unidade.endereco?.estado || '',
                    cep: unidade.endereco?.cep || '',
                },
            });
        }
    }, [unidade, form]);

    function onSubmit(values: z.infer<typeof UpdateUnidadeSaudeSchema>) {
        updateUnidade.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Unidade atualizada com sucesso!');
                    router.push(`/dashboard/unidades/${id}`);
                },
                onError: (error: any) => {
                    toast.error(error.message || 'Erro ao atualizar unidade');
                },
            }
        );
    }

    if (isLoading) return <LoadingSpinner />;

    if (!unidade) {
        return (
            <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL]}>
            <div className="space-y-10 pb-12">
                <Header title="Unidade não encontrada" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">A unidade de saúde solicitada não foi encontrada.</p>
                        <Link href="/dashboard/unidades">
                            <Button variant="outline" size="lg">Voltar para unidades</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
            </RequireRole>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.ADMINISTRADOR_PRINCIPAL]}>
            <div className="space-y-8 pb-12">
                <Header
                    title={`Editar Unidade: ${unidade.nome}`}
                    description="Atualize os dados cadastrais da unidade de saúde"
                    actionLabel="Voltar"
                    actionHref={`/dashboard/unidades/${id}`}
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl">Dados da Unidade de Saúde</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        control={form.control}
                                        name="nome"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nome da Unidade</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Ex: Hospital Municipal Central" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="tipo"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Tipo de Unidade</FormLabel>
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Selecione o tipo" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {Object.values(TipoUnidadeSaude).map((tipo) => (
                                                            <SelectItem key={tipo} value={tipo}>
                                                                {tipo.replace('_', ' ')}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="cnes"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>CNES</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="Ex: 1234567"
                                                        className="font-mono"
                                                        maxLength={7}
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="telefone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Telefone</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        placeholder="(00) 00000-0000"
                                                        value={formatTelefone(field.value || '')}
                                                        onChange={(e) => {
                                                            const nums = e.target.value.replace(/\D/g, '').slice(0, 11);
                                                            field.onChange(nums);
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Endereço */}
                                <div className="pt-8 border-t space-y-6">
                                    <h3 className="text-xl font-semibold">Endereço</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <FormField
                                            control={form.control}
                                            name="endereco.logradouro"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Logradouro</FormLabel>
                                                    <FormControl><Input placeholder="Rua, Avenida, etc." {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="endereco.numero"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Número</FormLabel>
                                                    <FormControl><Input placeholder="123" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="endereco.bairro"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Bairro</FormLabel>
                                                    <FormControl><Input placeholder="Centro" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="endereco.cidade"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Cidade</FormLabel>
                                                    <FormControl><Input placeholder="Brasília" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="endereco.estado"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Estado (UF)</FormLabel>
                                                    <FormControl>
                                                        <Input placeholder="DF" maxLength={2} {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="endereco.cep"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>CEP</FormLabel>
                                                    <FormControl><Input placeholder="70000-000" {...field} /></FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 pt-8">
                                    <Link href={`/dashboard/unidades/${id}`}>
                                        <Button type="button" variant="outline" size="lg">
                                            Cancelar
                                        </Button>
                                    </Link>
                                    <Button
                                        type="submit"
                                        size="lg"
                                        disabled={updateUnidade.isPending}
                                    >
                                        {updateUnidade.isPending ? 'Salvando...' : 'Salvar Alterações'}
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