// src/types/enums.ts
export enum Papeis {
    ADMINISTRADOR_PRINCIPAL = 'ADMINISTRADOR_PRINCIPAL',
    MEDICO = 'MEDICO',
    ENFERMEIRO = 'ENFERMEIRO',
}

export const GrupoRisco = {
    IDOSO: 'IDOSO',
    GESTANTE: 'GESTANTE',
    DIABETICO: 'DIABETICO',
    HIPERTENSO: 'HIPERTENSO',
    IMUNOSSUPRIMIDO: 'IMUNOSSUPRIMIDO',
    CRIANCA: 'CRIANCA',
    OBESO: 'OBESO',
    ASMATICO: 'ASMATICO',
} as const;

export enum NivelGravidade {
    VERMELHO = 'VERMELHO',
    LARANJA = 'LARANJA',
    AMARELO = 'AMARELO',
    VERDE = 'VERDE',
    AZUL = 'AZUL',
}

export enum Sexo {
    MASCULINO = 'MASCULINO',
    FEMININO = 'FEMININO',
    OUTRO = 'OUTRO',
}

export enum RacaCor {
    BRANCA = 'BRANCA',
    PRETA = 'PRETA',
    PARDA = 'PARDA',
    AMARELA = 'AMARELA',
    INDIGENA = 'INDIGENA',
    NAO_DECLARADO = 'NAO_DECLARADO',
}

export enum Escolaridade {
    FUNDAMENTAL = 'FUNDAMENTAL',
    MEDIO = 'MEDIO',
    SUPERIOR = 'SUPERIOR',
    POS_GRADUACAO = 'POS_GRADUACAO',
    SEM_ESCOLARIDADE = 'SEM_ESCOLARIDADE',
}

export enum TipoUnidadeSaude {
    HOSPITAL = 'HOSPITAL',
    UPA = 'UPA',
    UBS = 'UBS',
}

export type GrupoRisco = keyof typeof GrupoRisco;