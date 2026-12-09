# AvivaEBD 2.0 - compilação Android

Esta configuração é isolada na branch `android-apk-avivaebd2`. A branch `main` e o projeto AvivaEBD Multi-campo não são alterados.

## Estrutura
- O aplicativo web original permanece em `AvivaEBD2.0/`.
- O Capacitor usa essa pasta como `webDir`, sem duplicar os arquivos do sistema.
- O identificador Android é `com.ieab.avivaebd2`.

## Compilação
O workflow `avivaebd2-android-debug` no Codemagic instala as dependências, sincroniza o Capacitor e gera:
`android/app/build/outputs/apk/debug/app-debug.apk`

O APK debug é adequado para instalação e testes diretos. Para publicação na Play Store será necessária uma compilação release assinada.

## Observações
O app usa Firebase Firestore e bibliotecas carregadas por CDN; portanto, o dispositivo precisa de internet para esses serviços e recursos externos. As regras do Firestore continuam sendo a proteção dos dados; a configuração do cliente não substitui regras de segurança.

A geração do ícone e da tela de abertura com a logo oficial será concluída após preparar os arquivos gráficos nos tamanhos exigidos pelo Android.
