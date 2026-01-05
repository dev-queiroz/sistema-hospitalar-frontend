'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { usePaciente, useUpdatePaciente } from '@/hooks/usePaciente';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { UpdatePacienteSchema } from '@/schemas/paciente';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { useEffect } from 'react';
import {
    Escolaridade,
    GrupoRisco,
    Papeis,
    RacaCor,
    Sexo,
} from '@/types';
import { RequireRole } from '@/components/RequireRole';
import { Input } from '@/components/ui/input';
import { formatCPF, formatTelefone } from '@/lib/utils';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft } from 'lucide-react';

// Opções de grupos de risco
const gruposRiscoOptions: GrupoRisco[] = [
    GrupoRisco.IDOSO,
    GrupoRisco.GESTANTE,
    GrupoRisco.DIABETICO,
    GrupoRisco.HIPERTENSO,
    GrupoRisco.IMUNOSSUPRIMIDO,
    GrupoRisco.CRIANCA,
    GrupoRisco.OBESO,
    GrupoRisco.ASMATICO,
] as const;

export default function EditarPacientePage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const { data: paciente, isLoading: isLoadingPaciente } = usePaciente(id);
    const updatePaciente = useUpdatePaciente();

    const form = useForm<z.infer<typeof UpdatePacienteSchema>>({
        resolver: zodResolver(UpdatePacienteSchema),
        defaultValues: {
            nome: '',
            cpf: '',
            cns: '',
            dataNascimento: '',
            sexo: undefined,
            racaCor: undefined,
            escolaridade: undefined,
            telefone: '',
            email: '',
            gruposRisco: [],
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

    // Reset form com dados do backend
    useEffect(() => {
        if (!paciente) return;

        form.reset({
            nome: paciente.nome ?? '',
            cpf: paciente.cpf ?? '',
            cns: paciente.cns ?? '',
            dataNascimento: paciente.dataNascimento
                ? new Date(paciente.dataNascimento).toISOString().split('T')[0]
                : '',
            telefone: paciente.telefone ?? '',
            email: paciente.email ?? '',
            sexo: paciente.sexo ?? undefined,
            racaCor: paciente.racaCor ?? undefined,
            escolaridade: paciente.escolaridade ?? undefined,
            gruposRisco: paciente.gruposRisco as GrupoRisco[] ?? [],
            endereco: {
                logradouro: paciente.endereco?.logradouro ?? '',
                numero: paciente.endereco?.numero ?? '',
                bairro: paciente.endereco?.bairro ?? '',
                cidade: paciente.endereco?.cidade ?? '',
                estado: paciente.endereco?.estado ?? '',
                cep: paciente.endereco?.cep ?? '',
            },
        });
    }, [paciente, form]);

    // Submissão do formulário
    function onSubmit(values: z.infer<typeof UpdatePacienteSchema>) {
        updatePaciente.mutate(
            { id, data: values },
            {
                onSuccess: () => {
                    toast.success('Paciente atualizado com sucesso!');
                    router.push(`/dashboard/pacientes/${id}`);
                },
                onError: (error: any) => {
                    toast.error(`Erro ao atualizar paciente: ${error.message || 'Tente novamente'}`);
                },
            }
        );
    }

    if (isLoadingPaciente) return <LoadingSpinner />;

    if (!paciente) {
        return (
            <RequireRole allowedRoles={[Papeis.ENFERMEIRO]}>
            <div className="space-y-10 pb-12">
                <Header title="Paciente não encontrado" />
                <Card className="border-red-200 bg-red-50">
                    <CardContent className="pt-10 text-center">
                        <p className="text-xl mb-8">O paciente solicitado não foi encontrado.</p>
                        <Link href="/dashboard/pacientes">
                            <Button variant="outline" size="lg">
                                <ArrowLeft className="mr-2 h-5 w-5" />
                                Voltar para lista de pacientes
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
            </RequireRole>
        );
    }

    return (
        <RequireRole allowedRoles={[Papeis.ENFERMEIRO]}>
            <div className="space-y-8 pb-12">
                <Header
                    title={`Editar Paciente: ${paciente.nome}`}
                    description="Atualize os dados cadastrais do paciente"
                    actionLabel="Voltar"
                    actionHref={`/dashboard/pacientes/${id}`}
                />

                <Card className="shadow-xl">
                    <CardHeader>
                        <CardTitle className="text-2xl">Dados do Paciente</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Nome */}
                                    <FormField control={form.control} name="nome" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Nome completo</FormLabel>
                                            <FormControl><Input placeholder="Nome completo" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {/* CPF */}
                                    <FormField control={form.control} name="cpf" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>CPF</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="000.000.000-00"
                                                    value={formatCPF(field.value || '')}
                                                    onChange={(e) => {
                                                        const onlyNumbers = e.target.value.replace(/\D/g, '').slice(0, 11);
                                                        field.onChange(onlyNumbers);
                                                    }}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {/* CNS */}
                                    <FormField control={form.control} name="cns" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>CNS</FormLabel>
                                            <FormControl><Input placeholder="Cartão Nacional de Saúde" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {/* Telefone */}
                                    <FormField control={form.control} name="telefone" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Telefone</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="(00) 00000-0000"
                                                    value={formatTelefone(field.value || '')}
                                                    onChange={(e) => {
                                                        const onlyNumbers = e.target.value.replace(/\D/g, '').slice(0, 11);
                                                        field.onChange(onlyNumbers);
                                                    }}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {/* Email */}
                                    <FormField control={form.control} name="email" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email (opcional)</FormLabel>
                                            <FormControl><Input type="email" placeholder="email@exemplo.com" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {/* Data de Nascimento */}
                                    <FormField control={form.control} name="dataNascimento" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Data de Nascimento</FormLabel>
                                            <FormControl><Input type="date" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />

                                    {/* Sexo - Simplificado com valor atual exibido */}
                                    <FormField
                                        control={form.control}
                                        name="sexo"
                                        render={({ field }) => (
                                            <FormItem>
                                                <div className="space-y-1">
                                                    <FormLabel>Sexo</FormLabel>
                                                    {paciente.sexo && !Object.values(Sexo).includes(paciente.sexo as Sexo) ? (
                                                        <p className="text-sm text-amber-600 font-medium">
                                                            Valor atual: <span className="italic">{paciente.sexo}</span>
                                                        </p>
                                                    ) : paciente.sexo ? (
                                                        <p className="text-sm text-muted-foreground">
                                                            Valor atual: {paciente.sexo.charAt(0) + paciente.sexo.slice(1).toLowerCase()}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <Select
                                                    value={field.value ?? undefined}
                                                    onValueChange={field.onChange}
                                                >
                                                <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Selecione o sexo" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value={Sexo.MASCULINO}>Masculino</SelectItem>
                                                        <SelectItem value={Sexo.FEMININO}>Feminino</SelectItem>
                                                        <SelectItem value={Sexo.OUTRO}>Outro</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Selecione o sexo atualizado. O valor anterior é mostrado acima.
                                                </p>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Raça/Cor - Simplificado com valor atual exibido */}
                                    <FormField
                                        control={form.control}
                                        name="racaCor"
                                        render={({ field }) => (
                                            <FormItem>
                                                <div className="space-y-1">
                                                    <FormLabel>Raça/Cor</FormLabel>
                                                    {paciente.racaCor && !Object.values(RacaCor).includes(paciente.racaCor as RacaCor) ? (
                                                        <p className="text-sm text-amber-600 font-medium">
                                                            Valor atual (antigo): <span className="italic">{paciente.racaCor}</span>
                                                        </p>
                                                    ) : paciente.racaCor ? (
                                                        <p className="text-sm text-muted-foreground">
                                                            Valor atual: {paciente.racaCor.charAt(0) + paciente.racaCor.slice(1).toLowerCase()}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <Select
                                                    value={field.value ?? undefined}
                                                    onValueChange={field.onChange}
                                                >
                                                <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Selecione a raça/cor" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value={RacaCor.BRANCA}>Branca</SelectItem>
                                                        <SelectItem value={RacaCor.PRETA}>Preta</SelectItem>
                                                        <SelectItem value={RacaCor.PARDA}>Parda</SelectItem>
                                                        <SelectItem value={RacaCor.AMARELA}>Amarela</SelectItem>
                                                        <SelectItem value={RacaCor.INDIGENA}>Indígena</SelectItem>
                                                        <SelectItem value={RacaCor.NAO_DECLARADO}>Não declarado</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Selecione a opção correta conforme padrão atual do SUS.
                                                </p>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    {/* Escolaridade - Simplificado com valor atual exibido */}
                                    <FormField
                                        control={form.control}
                                        name="escolaridade"
                                        render={({ field }) => (
                                            <FormItem>
                                                <div className="space-y-1">
                                                    <FormLabel>Escolaridade</FormLabel>
                                                    {paciente.escolaridade && !Object.values(Escolaridade).includes(paciente.escolaridade as Escolaridade) ? (
                                                        <p className="text-sm text-amber-600 font-medium">
                                                            Valor atual (antigo): <span className="italic">{paciente.escolaridade}</span>
                                                        </p>
                                                    ) : paciente.escolaridade ? (
                                                        <p className="text-sm text-muted-foreground">
                                                            Valor atual: {paciente.escolaridade.charAt(0) + paciente.escolaridade.slice(1).toLowerCase()}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <Select
                                                    value={field.value ?? undefined}
                                                    onValueChange={field.onChange}
                                                >
                                                <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Selecione a escolaridade" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value={Escolaridade.SEM_ESCOLARIDADE}>Sem escolaridade</SelectItem>
                                                        <SelectItem value={Escolaridade.FUNDAMENTAL}>Fundamental</SelectItem>
                                                        <SelectItem value={Escolaridade.MEDIO}>Médio</SelectItem>
                                                        <SelectItem value={Escolaridade.SUPERIOR}>Superior</SelectItem>
                                                        <SelectItem value={Escolaridade.POS_GRADUACAO}>Pós-graduação</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Selecione o nível de escolaridade mais adequado.
                                                </p>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                {/* Endereço */}
                                <div className="space-y-6 pt-8 border-t">
                                    <h3 className="text-xl font-semibold">Endereço</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {['logradouro', 'numero', 'bairro', 'cidade', 'estado', 'cep'].map((fieldName) => (
                                            <FormField
                                                key={fieldName}
                                                control={form.control}
                                                name={`endereco.${fieldName}` as any}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>{fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}</FormLabel>
                                                        <FormControl>
                                                            <Input maxLength={fieldName === 'estado' ? 2 : undefined} {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Grupos de Risco */}
                                <div className="space-y-6 pt-8 border-t">
                                    <h3 className="text-xl font-semibold">Grupos de Risco</h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                        {gruposRiscoOptions.map((grupo) => (
                                            <FormField
                                                key={grupo}
                                                control={form.control}
                                                name="gruposRisco"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value?.includes(grupo)}
                                                                onCheckedChange={(checked) => {
                                                                    const updated = checked
                                                                        ? [...(field.value || []), grupo]
                                                                        : (field.value || []).filter(g => g !== grupo);
                                                                    field.onChange(updated);
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <FormLabel className="text-sm font-normal cursor-pointer">
                                                            {grupo}
                                                        </FormLabel>
                                                    </FormItem>
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 pt-8">
                                    <Link href={`/dashboard/pacientes/${id}`}>
                                        <Button type="button" variant="outline" size="lg">
                                            Cancelar
                                        </Button>
                                    </Link>
                                    <Button type="submit" size="lg" disabled={updatePaciente.isPending}>
                                        {updatePaciente.isPending ? 'Salvando...' : 'Salvar Alterações'}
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
