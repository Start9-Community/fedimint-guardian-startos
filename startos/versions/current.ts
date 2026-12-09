import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

const upstreamReleaseNotes =
  '[0.13.0](https://github.com/fedimint/fedimint/releases/tag/v0.13.0) · [0.13.1](https://github.com/fedimint/fedimint/releases/tag/v0.13.1)'

export const current = VersionInfo.of({
  version: '0.13.1:0',
  releaseNotes: {
    en_US: `Updates Fedimint to 0.13.1. Fixes Iroh stalls that could leave a guardian connected but not participating in consensus. Guardians creating a federation can use different patch versions if their major and minor versions and vendor suffixes match.

Fedimint release notes: ${upstreamReleaseNotes}`,
    es_ES: `Actualiza Fedimint a 0.13.1. Corrige bloqueos de Iroh que podían dejar a un guardián conectado sin participar en el consenso. Al crear una federación, los guardianes pueden usar distintas versiones de parche si coinciden las versiones mayor y menor y el sufijo del proveedor.

Notas de la versión de Fedimint: ${upstreamReleaseNotes}`,
    de_DE: `Aktualisiert Fedimint auf 0.13.1. Behebt Iroh-Blockaden, bei denen ein Guardian verbunden blieb, ohne zum Konsens beizutragen. Beim Einrichten einer Föderation dürfen sich die Patch-Versionen unterscheiden, wenn Haupt- und Nebenversion sowie Herstellerzusatz übereinstimmen.

Fedimint-Versionshinweise: ${upstreamReleaseNotes}`,
    pl_PL: `Aktualizuje Fedimint do 0.13.1. Naprawia blokady Iroh, przez które połączony strażnik mógł przestać uczestniczyć w konsensusie. Przy tworzeniu federacji wersje poprawek mogą się różnić, jeśli zgadzają się wersje główna i poboczna oraz sufiks dostawcy.

Informacje o wydaniach Fedimint: ${upstreamReleaseNotes}`,
    fr_FR: `Met à jour Fedimint vers la version 0.13.1. Corrige des blocages Iroh qui pouvaient laisser un guardian connecté sans participer au consensus. Lors de la création d'une fédération, les versions de correctif peuvent différer si les versions majeure et mineure et le suffixe du fournisseur correspondent.

Notes de version de Fedimint : ${upstreamReleaseNotes}`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
