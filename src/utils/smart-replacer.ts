/**
 * Smart Placeholder Replacement
 *
 * Detecta líneas de guiones bajos o puntos (placeholders) en el texto
 * y los reemplaza por variables semánticas basadas en el contexto.
 */

// Patrón base para detectar líneas de placeholder
// Incluye guiones bajos normales (_) y escapados (\_) que genera Turndown
const PH = '(?:\\\\_|_){2,}';

/**
 * Reemplaza placeholders en el markdown basándose en el contexto semántico.
 * El orden de las reglas es importante para evitar conflictos.
 */
export function replacePlaceholders(markdown: string): string {
  let result = markdown;

  // ============================================
  // 1. FECHAS COMPLEJAS (procesar primero)
  // ============================================

  // 1a. Fecha completa con ciudad: "En ___, a ___ de ___ de ___"
  result = result.replace(
    new RegExp(`(En\\s+)(${PH})(,\\s*a\\s+)(${PH})(\\s+de\\s+)(${PH})(\\s+de\\s+)(${PH})`, 'gi'),
    '$1{city}$3{day}$5{month}$7{year}'
  );

  // 1b. Fecha en negrita: "En **___** a **___**de **___** de **___**"
  result = result.replace(
    new RegExp(`(En\\s+\\*\\*)(${PH})(\\*\\*\\s*a\\s*\\*\\*)(${PH})(\\*\\*\\s*de\\s*\\*\\*)(${PH})(\\*\\*\\s*de\\s*\\*\\*)(${PH})(\\*\\*)`, 'gi'),
    '$1{city}$3{day}$5{month}$7{year}$9'
  );

  // 1c. Fecha sin ciudad: "a ___ de ___ de ___"
  result = result.replace(
    new RegExp(`(\\ba\\s+)(${PH})(\\s+de\\s+)(${PH})(\\s+de\\s+)(${PH})`, 'gi'),
    '$1{day}$3{month}$5{year}'
  );

  // 1d. Fecha corta con ciudad: "En ___, a ___ de ___."
  result = result.replace(
    new RegExp(`(En\\s+)(${PH})(,\\s*a\\s+)(${PH})(\\s*de\\s*)(${PH})(\\.?)`, 'gi'),
    '$1{city}$3{day}$5{month_year}$7'
  );

  // 1e. Fecha corta sin ciudad: "a ___de___."
  result = result.replace(
    new RegExp(`(\\ba\\s+)(${PH})(\\s*de\\s*)(${PH})(\\.?)(?!\\s*de)`, 'gi'),
    '$1{day}$3{month_year}$5'
  );

  // 1f. Formato compacto: "En ___a ___de___."
  result = result.replace(
    new RegExp(`(En\\s*)(${PH})(\\s*a\\s*)(${PH})(\\s*de\\s*)(${PH})(\\.?)`, 'gi'),
    '$1{city}, a {day} de {month_year}$7'
  );

  // 1g. **Fecha:** ___ de ___ de ___
  result = result.replace(
    new RegExp(`(\\*\\*Fecha:\\*\\*\\s*)(${PH})(\\s*de\\s*)(${PH})(\\s*de\\s*)(${PH})`, 'gi'),
    '$1{day}$3{month}$5{year}'
  );

  // ============================================
  // 2. DATOS DEL PACIENTE
  // ============================================

  // Nombre del paciente (múltiples formatos)
  result = result.replace(
    new RegExp(`(\\*\\*Nombre del paciente:\\*\\*)(${PH})`, 'gi'),
    '$1{patient_name}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Nombre del paciente:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{patient_name}'
  );
  result = result.replace(
    new RegExp(`(Nombre del paciente:\\s*)(${PH})`, 'gi'),
    '$1{patient_name}'
  );
  result = result.replace(
    new RegExp(`(Nombre del paciente\\s+)(${PH})`, 'gi'),
    '$1{patient_name}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Nombre y apellidos:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{patient_name}'
  );

  // Nombre del representante
  result = result.replace(
    new RegExp(`(Nombre del representante\\s*)(${PH})`, 'gi'),
    '$1{representative_name}'
  );

  // Fecha de nacimiento (múltiples formatos)
  result = result.replace(
    new RegExp(`(\\*\\*?Fecha de nacimiento\\s*(?:[\\/\\|]\\s*DNI)?:?\\*\\*?:?\\s*)(${PH})`, 'gi'),
    '$1{birth_date}'
  );
  result = result.replace(
    new RegExp(`(Fecha de nacimiento\\s*)(${PH})`, 'gi'),
    '$1{birth_date}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Fecha de nacimiento \\/ DNI o Pasaporte:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{birth_date_id}'
  );

  // DNI / NIF (múltiples formatos)
  result = result.replace(
    new RegExp(`(DNI:?\\s*)(${PH})`, 'gi'),
    '$1{patient_id}'
  );
  result = result.replace(
    new RegExp(`(NIF:?\\s*)(${PH})`, 'gi'),
    '$1{patient_id}'
  );

  // Domicilio (múltiples formatos)
  result = result.replace(
    new RegExp(`(\\*\\*?Domicilio(?:\\s+Incl\\.?\\s+CP\\s+y\\s+población)?:?\\*\\*?:?\\s*)(${PH})`, 'gi'),
    '$1{address}'
  );
  result = result.replace(
    new RegExp(`(Domicilio:?\\s*)(${PH})`, 'gi'),
    '$1{address}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Dirección \\(incl\\.? CP y ciudad\\):\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{address}'
  );

  // Población / Ciudad
  result = result.replace(
    new RegExp(`(Población:?\\s*)(${PH})`, 'gi'),
    '$1{city}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*?P\\*\\*?oblación:?\\s*)(${PH})`, 'gi'),
    '$1{city}'
  );

  // Teléfono / Email (múltiples formatos)
  result = result.replace(
    new RegExp(`(Teléfono\\s*\\/\\s*Email:\\s*)(${PH})`, 'gi'),
    '$1{phone_email}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Teléfono\\s*\\/\\s*Email:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{phone_email}'
  );
  result = result.replace(
    new RegExp(`(Teléfonos?:?\\s*)(${PH})`, 'gi'),
    '$1{phone}'
  );

  // Estimado Sr/Sra
  result = result.replace(
    new RegExp(`(Estimado\\s+Sr\\/Sra\\.?\\s*)(${PH})`, 'gi'),
    '$1{patient_name}'
  );

  // ============================================
  // 3. DATOS MÉDICOS / PROFESIONALES
  // ============================================

  // Doctor/a, Dr/Dra, Dr./Dra. (múltiples formatos)
  result = result.replace(
    new RegExp(`(\\*\\*El doctor\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{doctor_name}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*El doctor\\s+)(${PH})(\\*\\*)`, 'gi'),
    '$1{doctor_name}$3'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Doctor\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{doctor_name}'
  );
  result = result.replace(
    new RegExp(`(El médico\\s+Dr\\/Dra\\.?\\s*)(${PH})`, 'gi'),
    '$1{doctor_name}'
  );
  result = result.replace(
    new RegExp(`(Doctor\\/a\\s*)(${PH})`, 'gi'),
    '$1{doctor_name}'
  );
  result = result.replace(
    new RegExp(`(Dr\\.?\\/Dra\\.?\\s*)(${PH})`, 'gi'),
    '$1{doctor_name}'
  );
  result = result.replace(
    new RegExp(`(Dr\\/a\\.?\\s*)(${PH})`, 'gi'),
    '$1{doctor_name}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Firma del médico:\\s*)(${PH})(\\*\\*)`, 'gi'),
    '$1{doctor_signature}$3'
  );

  // Número de colegiado (múltiples formatos)
  result = result.replace(
    new RegExp(`(colegiado:?\\s*)(${PH})`, 'gi'),
    '$1{license_number}'
  );
  result = result.replace(
    new RegExp(`(NºC\\s*)(${PH})`, 'gi'),
    '$1{license_number}'
  );
  result = result.replace(
    new RegExp(`(número de colegiado\\s*)(${PH})`, 'gi'),
    '$1{license_number}'
  );

  // Centro médico
  result = result.replace(
    new RegExp(`((?:el )?centro:?\\s*)(${PH})`, 'gi'),
    '$1{clinic_name}'
  );

  // Alternativas
  result = result.replace(
    new RegExp(`(alternativas?:?\\s*)(${PH})`, 'gi'),
    '$1{alternatives}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Alternativa\\(s\\) consideradas:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{alternatives}'
  );

  // ============================================
  // 4. FIRMAS
  // ============================================

  // Firma del paciente
  result = result.replace(
    new RegExp(`(\\*\\*Firma del paciente\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{patient_signature}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Firma del paciente \\/ representante legal:\\s*)(${PH})(\\*\\*)`, 'gi'),
    '$1{patient_signature}$3'
  );
  result = result.replace(
    new RegExp(`(Firma del paciente:?\\s*)(${PH})`, 'gi'),
    '$1{patient_signature}'
  );

  // Representante legal
  result = result.replace(
    new RegExp(`(\\*\\*Representante legal\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{representative_signature}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Representante legal\\s+)(${PH})(\\s*\\(si procede\\)\\*\\*)`, 'gi'),
    '$1{representative_signature}$3'
  );
  result = result.replace(
    new RegExp(`(Representante legal:?\\s*)(${PH})`, 'gi'),
    '$1{representative_signature}'
  );

  // Testigo
  result = result.replace(
    new RegExp(`(\\*\\*Testigo\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{witness_signature}'
  );
  result = result.replace(
    new RegExp(`(Testigo:?\\s*)(${PH})`, 'gi'),
    '$1{witness_signature}'
  );

  // Paciente o persona autorizada
  result = result.replace(
    new RegExp(`(\\*\\*Paciente o Persona Autorizada para Firmar por el Paciente\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{patient_signature}'
  );

  // ============================================
  // 5. LUGAR Y FECHA
  // ============================================

  result = result.replace(
    new RegExp(`(\\*\\*Lugar:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{city}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Lugar y fecha:\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{place_date}'
  );
  result = result.replace(
    new RegExp(`(Fecha y lugar:?\\s*)(${PH})`, 'gi'),
    '$1{place_date}'
  );
  result = result.replace(
    new RegExp(`(\\*\\*Fecha\\*\\*\\s*)(${PH})`, 'gi'),
    '$1{date}'
  );
  result = result.replace(
    new RegExp(`(fecha:?\\s*)(${PH})`, 'gi'),
    '$1{date}'
  );

  // ============================================
  // 6. PRODUCTOS / MATERIALES
  // ============================================

  // Marca del producto
  result = result.replace(
    new RegExp(`(\\(marca\\)\\s*)(${PH})`, 'gi'),
    '$1{product_brand}'
  );
  result = result.replace(
    new RegExp(`(marca:?\\s*)(${PH})`, 'gi'),
    '$1{product_brand}'
  );

  // Hilos de
  result = result.replace(
    new RegExp(`(hilos de\\s*)(${PH})`, 'gi'),
    '$1{thread_type}'
  );

  // Plataforma (telemedicina)
  result = result.replace(
    new RegExp(`(plataforma\\s*)(${PH})`, 'gi'),
    '$1{platform_name}'
  );

  // ============================================
  // 7. OTROS CAMPOS
  // ============================================

  // Licenciado (al inicio de línea, es un nombre)
  result = result.replace(
    new RegExp(`^(${PH})(,\\s*licenciado)`, 'gim'),
    '{doctor_name}$2'
  );

  // Fumador checkbox (al inicio de línea o después de **)
  result = result.replace(
    new RegExp(`^(${PH})(\\s*No fumo)`, 'gim'),
    '{checkbox}$2'
  );
  result = result.replace(
    new RegExp(`^(${PH})(\\s*Soy fumador)`, 'gim'),
    '{checkbox}$2'
  );
  result = result.replace(
    new RegExp(`^(${PH})(\\s*He fumado)`, 'gim'),
    '{checkbox}$2'
  );
  result = result.replace(
    new RegExp(`(\\*\\*)(${PH})(\\*\\*\\s*He fumado)`, 'gi'),
    '$1{checkbox}$3'
  );

  // ============================================
  // 8. LIMPIEZA FINAL
  // ============================================

  // Reducir placeholders huérfanos muy largos
  result = result.replace(/(?:\\_|_){10,}/g, '________');

  return result;
}

/**
 * Función auxiliar para debug: muestra qué placeholders se detectaron
 */
export function detectPlaceholders(markdown: string): string[] {
  const matches = markdown.match(/(?:\\_|_){2,}/g) || [];
  return [...new Set(matches)];
}
