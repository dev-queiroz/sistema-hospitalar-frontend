// src/schemas/paciente.ts
import { z } from 'zod';
import { Escolaridade, RacaCor, Sexo } from '@/types';

const GRUPOS_RISCO = [
    'IDOSO',
    'GESTANTE',
    'DIABETICO',
    'HIPERTENSO',
    'IMUNOSSUPRIMIDO',
    'CRIANCA',
    'OBESO',
    'ASMATICO',
] as const;

const EnderecoSchema = z.object({
    logradouro: z.string().min(1, 'Logradouro é obrigatório'),
    numero: z.string().min(1, 'Número é obrigatório'),
    bairro: z.string().min(1, 'Bairro é obrigatório'),
    cidade: z.string().min(1, 'Cidade é obrigatória'),
    estado: z.string().min(1, 'Estado é obrigatório').max(2, 'Estado deve ter 2 letras'),
    cep: z.string().regex(/^\d{8}$/, 'CEP deve ter exatamente 8 dígitos'),
    complemento: z.string().optional(),
});

export const CreatePacienteSchema = z.object({
    nome: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),

    cpf: z
        .string()
        .regex(/^\d{11}$/, 'CPF deve ter exatamente 11 dígitos'),

    telefone: z
        .string()
        .regex(/^\d{10,11}$/, 'Telefone deve ter 10 ou 11 dígitos'),

    cns: z.string().regex(/^\d{15}$/, 'CNS deve ter exatamente 15 dígitos'),

    dataNascimento: z.string().date('Data de nascimento inválida'),

    sexo: z.nativeEnum(Sexo),

    racaCor: z.nativeEnum(RacaCor),

    escolaridade: z.nativeEnum(Escolaridade),

    endereco: EnderecoSchema,

    email: z.string().email('Email inválido').optional().or(z.literal('')),

    gruposRisco: z.array(z.enum(GRUPOS_RISCO)).optional(),

    consentimentoLGPD: z.boolean(),
});

export const UpdatePacienteSchema = CreatePacienteSchema.partial().omit({ consentimentoLGPD: true });

export type CreatePacienteInput = z.infer<typeof CreatePacienteSchema>;
export type UpdatePacienteInput = z.infer<typeof UpdatePacienteSchema>;