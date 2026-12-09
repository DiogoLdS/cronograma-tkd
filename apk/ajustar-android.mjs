// Ajustes no projeto Android que o Capacitor gera (roda no GitHub Actions, antes de compilar).
// - número da versão sobe a cada build, para o celular aceitar a atualização por cima
// - tela de abertura do Android 12+ na cor do app
import { readFileSync, writeFileSync } from 'node:fs';

const numero = Number(process.env.NUMERO || 1);

function trocar(arquivo, de, para) {
  const texto = readFileSync(arquivo, 'utf8');
  const achou = typeof de === 'string' ? texto.includes(de) : de.test(texto);
  if (!achou) throw new Error(`Não achei ${de} em ${arquivo}`);
  writeFileSync(arquivo, texto.replace(de, para));
}

trocar('android/app/build.gradle', /versionCode \d+/, `versionCode ${numero}`);
trocar('android/app/build.gradle', /versionName "[^"]*"/, `versionName "1.${numero}"`);
trocar(
  'android/app/src/main/res/values/styles.xml',
  '<item name="android:background">@drawable/splash</item>',
  '<item name="android:background">@drawable/splash</item>\n        <item name="windowSplashScreenBackground">#1d1b22</item>'
);

console.log(`Android ajustado: versão 1.${numero} (código ${numero})`);
