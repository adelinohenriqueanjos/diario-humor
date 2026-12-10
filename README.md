# 📔 Diário de Humor

App React Native (Expo + TypeScript) para registrar humor diário,
visualizar padrões e receber insights personalizados.

## Stack
- Expo + TypeScript
- Zustand + MMKV (persistência)
- expo-local-authentication (biometria)
- expo-notifications (lembretes)
- Victory Native (gráficos)
- Reanimated (animações)
- Supabase (backup opcional)

## Rodar o protótipo em um celular Android

Este projeto usa módulos nativos, como MMKV e Skia. Por isso, não abre no
Expo Go: `npm run android` cria e instala uma development build do app.

### 1. Preparar o ambiente

No Linux, use Java 17 e configure o SDK Android no mesmo terminal em que vai
iniciar o app:

```bash
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export ANDROID_HOME=/opt/android-sdk
export ANDROID_SDK_ROOT=/opt/android-sdk

npm install
```

### 2. Preparar o Galaxy A32

1. Abra **Configurações → Sobre o telefone → Informações do software**.
2. Toque sete vezes em **Número da versão** e informe o PIN, se solicitado.
3. Volte às Configurações e abra **Opções do desenvolvedor**.
4. Ative **Depuração USB**.
5. Conecte o celular ao computador, desbloqueie-o e aceite **Permitir depuração
   USB?**. Se necessário, escolha **Transferência de arquivos** na notificação
   de USB.

Confira no terminal:

```bash
adb devices
```

O celular deve aparecer com o estado `device`. Se a lista estiver vazia ou
mostrar `unauthorized`, confira a depuração USB e aceite a autorização no
celular.

### 3. Compilar, instalar e abrir

Na pasta do projeto, rode:

```bash
npm run android
```

O comando compila o app, instala-o no celular e inicia o servidor Expo. Mantenha
o terminal aberto enquanto testa; alterações no código são atualizadas durante
o desenvolvimento.

Para usar um emulador Android, inicie-o antes de executar `npm run android`.
No iOS, use `npm run ios` em um Mac com Xcode instalado.
