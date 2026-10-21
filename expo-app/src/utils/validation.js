/**
 * Utilitários de validação e formatação para campos de formulários do BuildFlow
 */

// Lista oficial das Unidades Federativas do Brasil
export const BRAZILIAN_UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

// DDDs válidos no Brasil
export const VALID_DDDS = [
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
];

/**
 * Remove todos os caracteres que não sejam dígitos numéricos.
 */
export const cleanDigits = (value) => {
  return String(value || '').replace(/\D/g, '');
};

/**
 * Formata CPF progressivamente (000.000.000-00)
 */
export const formatCPF = (value) => {
  const digits = cleanDigits(value).slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
};

/**
 * Validação oficial de CPF (dígitos verificadores + repetidos)
 */
export const validateCPF = (value, { required = true } = {}) => {
  const digits = cleanDigits(value);

  if (!digits) {
    if (required) {
      return { isValid: false, message: 'CPF é obrigatório.' };
    }
    return { isValid: true, message: null };
  }

  if (digits.length !== 11) {
    return { isValid: false, message: 'CPF deve conter 11 dígitos.' };
  }

  // Rejeita sequências de dígitos idênticos (00000000000, 11111111111, etc.)
  if (/^(\d)\1{10}$/.test(digits)) {
    return { isValid: false, message: 'CPF inválido (dígitos repetidos).' };
  }

  // Primeiro dígito verificador
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(digits.charAt(i), 10) * (10 - i);
  }
  let rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(digits.charAt(9), 10)) {
    return { isValid: false, message: 'CPF inválido. Verifique os dígitos.' };
  }

  // Segundo dígito verificador
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(digits.charAt(i), 10) * (11 - i);
  }
  rev = 11 - (sum % 11);
  if (rev === 10 || rev === 11) rev = 0;
  if (rev !== parseInt(digits.charAt(10), 10)) {
    return { isValid: false, message: 'CPF inválido. Verifique os dígitos.' };
  }

  return { isValid: true, message: null };
};

export const isValidCPF = (value, options) => validateCPF(value, options).isValid;

/**
 * Formata Telefone brasileiro progressivamente:
 * 10 dígitos: (XX) XXXX-XXXX
 * 11 dígitos: (XX) XXXXX-XXXX
 */
export const formatPhone = (value) => {
  const digits = cleanDigits(value).slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
};

/**
 * Validação de Telefone Brasileiro
 */
export const validatePhone = (value, { required = false } = {}) => {
  const digits = cleanDigits(value);

  if (!digits) {
    if (required) {
      return { isValid: false, message: 'Telefone é obrigatório.' };
    }
    return { isValid: true, message: null };
  }

  if (digits.length < 10 || digits.length > 11) {
    return {
      isValid: false,
      message: 'Telefone deve ter 10 ou 11 dígitos com DDD (ex: (11) 98765-4321).',
    };
  }

  // Validação do DDD
  const ddd = digits.slice(0, 2);
  if (!VALID_DDDS.includes(ddd)) {
    return { isValid: false, message: `DDD (${ddd}) inválido.` };
  }

  // Se tiver 11 dígitos (celular), o nono dígito precisa ser 9
  if (digits.length === 11 && digits.charAt(2) !== '9') {
    return {
      isValid: false,
      message: 'Celulares com 11 dígitos devem começar com o número 9 após o DDD.',
    };
  }

  return { isValid: true, message: null };
};

export const isValidPhone = (value, options) => validatePhone(value, options).isValid;

/**
 * Formata CEP progressivamente (00000-000)
 */
export const formatCEP = (value) => {
  const digits = cleanDigits(value).slice(0, 8);
  if (!digits) return '';
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`;
};

/**
 * Validação de CEP
 */
export const validateCEP = (value, { required = false } = {}) => {
  const digits = cleanDigits(value);

  if (!digits) {
    if (required) {
      return { isValid: false, message: 'CEP é obrigatório.' };
    }
    return { isValid: true, message: null };
  }

  if (digits.length !== 8) {
    return { isValid: false, message: 'CEP deve conter 8 dígitos (ex: 01310-100).' };
  }

  return { isValid: true, message: null };
};

export const isValidCEP = (value, options) => validateCEP(value, options).isValid;

/**
 * Validação de E-mail
 */
export const validateEmail = (value, { required = true } = {}) => {
  const str = String(value || '').trim();

  if (!str) {
    if (required) {
      return { isValid: false, message: 'E-mail é obrigatório.' };
    }
    return { isValid: true, message: null };
  }

  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

  if (!emailRegex.test(str)) {
    return { isValid: false, message: 'Digite um e-mail válido (ex: nome@empresa.com.br).' };
  }

  return { isValid: true, message: null };
};

export const isValidEmail = (value, options) => validateEmail(value, options).isValid;

/**
 * Retorna a data de hoje no formato brasileiro DD/MM/AAAA
 */
export const getTodayDateBR = () => {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Converte data ISO (AAAA-MM-DD ou com timestamp) para o formato brasileiro DD/MM/AAAA
 */
export const formatISOToDateBR = (isoString) => {
  if (!isoString) return '';
  const str = String(isoString).trim();
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    return `${m[3]}/${m[2]}/${m[1]}`;
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
    return str;
  }
  return formatDateBR(str);
};

/**
 * Converte data brasileira DD/MM/AAAA para o formato ISO AAAA-MM-DD
 */
export const parseDateBRToISO = (dateBR) => {
  if (!dateBR) return null;
  const str = String(dateBR).trim();
  const matchBR = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchBR) {
    const [, d, m, y] = matchBR;
    return `${y}-${m}-${d}`;
  }
  const matchISO = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchISO) {
    return matchISO[0];
  }
  return str;
};

/**
 * Formata Data brasileira DD/MM/AAAA progressivamente à medida que o usuário digita
 */
export const formatDateBR = (value) => {
  if (!value) return '';
  const str = String(value).trim();

  // Se já for uma data no formato ISO AAAA-MM-DD, converte primeiro
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }

  const digits = cleanDigits(str).slice(0, 8);
  if (!digits) return '';
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

// Alias para compatibilidade
export const formatDate = formatDateBR;

/**
 * Validação de Data brasileira (DD/MM/AAAA) com validação de calendário
 */
export const validateDateBR = (value, { required = false, fieldName = 'Data' } = {}) => {
  const str = String(value || '').trim();

  if (!str) {
    if (required) {
      return { isValid: false, message: `${fieldName} é obrigatória.`, iso: null };
    }
    return { isValid: true, message: null, iso: null };
  }

  // Permite tanto DD/MM/AAAA quanto AAAA-MM-DD (para compatibilidade)
  let day, month, year;
  const matchBR = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const matchISO = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (matchBR) {
    day = parseInt(matchBR[1], 10);
    month = parseInt(matchBR[2], 10);
    year = parseInt(matchBR[3], 10);
  } else if (matchISO) {
    year = parseInt(matchISO[1], 10);
    month = parseInt(matchISO[2], 10);
    day = parseInt(matchISO[3], 10);
  } else {
    return {
      isValid: false,
      message: `${fieldName} deve estar no formato DD/MM/AAAA (ex: 15/05/2026).`,
      iso: null,
    };
  }

  if (year < 1920 || year > 2100) {
    return { isValid: false, message: `${fieldName}: ano deve estar entre 1920 e 2100.`, iso: null };
  }

  if (month < 1 || month > 12) {
    return { isValid: false, message: `${fieldName}: mês inválido (01 a 12).`, iso: null };
  }

  const dateObj = new Date(year, month - 1, day);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    return { isValid: false, message: `${fieldName}: dia inválido para o mês informado.`, iso: null };
  }

  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { isValid: true, message: null, iso };
};

// Alias para compatibilidade
export const validateDate = validateDateBR;
export const isValidDate = (value, options) => validateDateBR(value, options).isValid;

/**
 * Validação de Estado (UF)
 */
export const validateUF = (value, { required = false } = {}) => {
  const uf = String(value || '').trim().toUpperCase();

  if (!uf) {
    if (required) {
      return { isValid: false, message: 'Estado (UF) é obrigatório.' };
    }
    return { isValid: true, message: null };
  }

  if (!BRAZILIAN_UFS.includes(uf)) {
    return { isValid: false, message: `UF "${uf}" não é um estado brasileiro válido.` };
  }

  return { isValid: true, message: null };
};

export const isValidUF = (value, options) => validateUF(value, options).isValid;

/**
 * Validação de campo texto obrigatório
 */
export const validateRequired = (value, fieldName = 'Campo', minLength = 1) => {
  const str = String(value || '').trim();
  if (str.length < minLength) {
    if (minLength > 1) {
      return { isValid: false, message: `${fieldName} deve ter no mínimo ${minLength} caracteres.` };
    }
    return { isValid: false, message: `${fieldName} é obrigatório.` };
  }
  return { isValid: true, message: null };
};

/**
 * Validação de número positivo / monetário
 */
export const validatePositiveNumber = (value, fieldName = 'Valor', { required = false } = {}) => {
  const str = String(value ?? '').trim();
  if (!str) {
    if (required) {
      return { isValid: false, message: `${fieldName} é obrigatório.` };
    }
    return { isValid: true, message: null };
  }

  const sanitized = str.replace(/\./g, '').replace(',', '.');
  const num = parseFloat(sanitized);

  if (isNaN(num) || num < 0) {
    return { isValid: false, message: `${fieldName} deve ser um valor numérico válido maior ou igual a zero.` };
  }

  return { isValid: true, message: null, parsed: num };
};
