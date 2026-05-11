import { Alert, Linking, Platform } from 'react-native';
import { API_URL, apiClient } from './client';

const movementPdfPath = (id: string) => `/movements/${id}/pdf`;
const productPdfPath = (id: string) => `/products/${id}/pdf`;
const totalInventoryPdfPath = '/products/report/total';
const alertsPdfPath = '/dashboard/report/alerts';

export function movementPdfUrl(id: string): string {
  return `${API_URL}${movementPdfPath(id)}`;
}

export function productPdfUrl(id: string): string {
  return `${API_URL}${productPdfPath(id)}`;
}

export function totalInventoryPdfUrl(): string {
  return `${API_URL}${totalInventoryPdfPath}`;
}

export function alertsPdfUrl(): string {
  return `${API_URL}${alertsPdfPath}`;
}

/**
 * Abre el PDF del comprobante de un movimiento.
 *
 * Estrategia:
 *  1. Hacer un HEAD/GET ligero al endpoint para verificar que el movimiento existe.
 *     Esto evita mandar al usuario al navegador externo a ver un 404.
 *  2. Delegar la apertura al sistema (Linking). El backend devuelve `inline`,
 *     así el navegador renderiza el PDF en lugar de descargar.
 *
 * Devuelve `true` si abrió, `false` si hubo error (ya mostrado al usuario).
 */
export async function openMovementPdf(id: string): Promise<boolean> {
  const url = movementPdfUrl(id);

  // 1. Verificar que el endpoint responde antes de salir de la app.
  try {
    await apiClient.head(movementPdfPath(id));
  } catch (err: any) {
    // axios timeout / network / 4xx / 5xx
    const status = err?.response?.status;
    if (status === 404) {
      Alert.alert('Comprobante no encontrado', 'Este movimiento no existe o fue eliminado.');
    } else if (status && status >= 500) {
      Alert.alert('Error del servidor', 'No se pudo generar el PDF. Intenta de nuevo en unos segundos.');
    } else {
      Alert.alert(
        'Sin conexión',
        `No se puede contactar al servidor (${API_URL}). Verifica que el backend esté corriendo y la URL sea accesible desde este dispositivo.`,
      );
    }
    return false;
  }

  // 2. Abrir en el handler del sistema.
  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('No se puede abrir', `Ningún visor disponible para abrir ${url}`);
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch (err) {
    if (Platform.OS === 'web') {
      // En web Linking.openURL puede fallar por bloqueos de pop-up.
      Alert.alert('Bloqueado por el navegador', 'Permite las pop-ups para este sitio para ver el PDF.');
    } else {
      Alert.alert('Error', 'No se pudo abrir el PDF.');
    }
    return false;
  }
}

/**
 * Abre el PDF de la ficha de un producto.
 */
export async function openProductPdf(id: string): Promise<boolean> {
  const url = productPdfUrl(id);

  try {
    await apiClient.head(productPdfPath(id));
  } catch (err: any) {
    const status = err?.response?.status;
    if (status === 404) {
      Alert.alert('No encontrado', 'El producto solicitado no existe.');
    } else if (status && status >= 500) {
      Alert.alert('Error del servidor', 'No se pudo generar el PDF. Intenta de nuevo en unos segundos.');
    } else {
      Alert.alert('Sin conexión', 'No se puede contactar al servidor.');
    }
    return false;
  }

  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('No se puede abrir', `Ningún visor disponible para abrir ${url}`);
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch (err) {
    if (Platform.OS === 'web') {
      Alert.alert('Bloqueado por el navegador', 'Permite las pop-ups para este sitio para ver el PDF.');
    } else {
      Alert.alert('Error', 'No se pudo abrir el PDF.');
    }
    return false;
  }
}

/**
 * Abre el PDF del inventario total consolidado.
 */
export async function openTotalInventoryPdf(): Promise<boolean> {
  const url = totalInventoryPdfUrl();

  try {
    // En este caso no hacemos HEAD porque es un reporte generado dinámicamente que siempre "existe"
    // pero si falla, el backend devolverá 500 o error.
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('No se puede abrir', `Ningún visor disponible para abrir ${url}`);
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch (err) {
    if (Platform.OS === 'web') {
      Alert.alert('Bloqueado por el navegador', 'Permite las pop-ups para este sitio para ver el PDF.');
    } else {
      Alert.alert('Error', 'No se pudo abrir el PDF.');
    }
    return false;
  }
}

/**
 * Abre el PDF del reporte de alertas.
 */
export async function openAlertsPdf(): Promise<boolean> {
  const url = alertsPdfUrl();

  try {
    const supported = await Linking.canOpenURL(url);
    if (!supported) {
      Alert.alert('No se puede abrir', `Ningún visor disponible para abrir ${url}`);
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch (err) {
    if (Platform.OS === 'web') {
      Alert.alert('Bloqueado por el navegador', 'Permite las pop-ups para este sitio para ver el PDF.');
    } else {
      Alert.alert('Error', 'No se pudo abrir el PDF.');
    }
    return false;
  }
}
