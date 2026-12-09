# Splurifai Soulseek

La extensión de Splurifai que ofrece archivos de música de Soulseek a través de un relé tuyo, en tu PC o en tu servidor. Es un producto aparte de la app, que viene sin extensiones y nunca almacena, indexa ni transmite audio por su cuenta.

- **Soulseek 1.0.4** · [código](soulseek/) · [archivo](repository/soulseek-1.0.4.splurifai) · firmante `9b631e404fc58a75a4ec08e7663c7dd0bb575f70f530a34a89b5e066ab620a97`
  Ofrece archivos de música de Soulseek a través de un relé tuyo (el que corre junto a slskd, en tu PC o en tu servidor). Al instalar le das la dirección del relé; solo habla con ella y no contacta ningún otro sitio. No es de la red de Splurifai: sus ofertas no llevan hash, distancia ni reputación.

## Qué hace

- Busca en tu relé los archivos de una canción, para escucharla o descargarla.
- Solo habla con la dirección que le des; no contacta ningún otro sitio.
- Sus ofertas no son de la red de Splurifai: no llevan hash, distancia ni reputación.

**El relé no viene incluido.** Aquí está solo la extensión; quien quiera usarla conecta su propio relé.

## Instalar

1. Descarga el archivo `.splurifai` de la [última versión](../../releases/latest).
2. En Splurifai, abre Biblioteca → Ajustes → Extensiones → «Instalar desde archivo», elige el archivo y da la dirección y la clave de tu relé.
3. Antes de instalar, la app muestra la huella de su firmante y la dirección de este código. Solo instala extensiones de usuarios en los que confíes y revisa que el código no sea malicioso.

Para recibir las versiones nuevas sin descargarlas a mano, en Extensiones usa «Agregar repositorio» con esta dirección:

```
https://raw.githubusercontent.com/eddxcr20/splurifai-soulseek/main/repository/index.json
```

Una versión nueva solo se instala si viene firmada con la misma llave, y la app la muestra antes de instalarla.

## Verificar un archivo

Cada archivo lleva la llave pública de su firmante y una firma Ed25519 sobre su contenido exacto: el manifiesto y el código. Con Node.js 18 o más nuevo, sin instalar nada:

```sh
node tools/verify.mjs repository/<archivo>.splurifai soulseek
```

## Si una llave se compromete

El firmante publica en `repository/index.json` una declaración de revocación firmada con esa misma llave. La app la aplica al leer el repositorio y la pasa a tus otros dispositivos y a tus amigos: lo firmado con esa llave deja de usarse al instante, aunque ya esté instalado.

## Licencia

GNU General Public License v3.0: ver [`LICENSE`](LICENSE).
