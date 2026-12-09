import { FileHelper } from '@start9labs/start-sdk'
import { manifest as bitcoinManifest } from 'bitcoin-core-startos/startos/manifest'
import {
  rpcCookieName,
  rpcHostId,
  rpcPort,
  rpcVolumeId,
} from 'bitcoin-core-startos/startos/utils'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { storeJson } from './fileModels/store'
import { uiPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Fedimint!'))

  const store = await storeJson.read().const(effects)
  if (!store?.bitcoinBackend) {
    throw new Error(
      i18n(
        'Bitcoin backend is not configured — run the Bitcoin Configuration task',
      ),
    )
  }
  if (!store.guardianPassword) {
    throw new Error(i18n('Guardian password has not been set'))
  }
  const { bitcoinBackend, guardianPassword } = store

  if (bitcoinBackend.type === 'bitcoind') {
    // An older Bitcoin lacks the public volume, and mounting a missing volume fails the start.
    const hasRpcVolume = await sdk
      .getServiceManifest(effects, 'bitcoind', (m) =>
        m?.volumes.includes(rpcVolumeId),
      )
      .const()
    if (hasRpcVolume === false) {
      return sdk.Daemons.of(effects).addHealthCheck('bitcoin', {
        ready: {
          display: i18n('Bitcoin Connection'),
          gracePeriod: 0,
          trigger: sdk.trigger.onceTrigger,
          fn: () => ({
            result: 'failure',
            message: i18n('Update Bitcoin so the guardian can connect to it'),
          }),
        },
        requires: [],
      })
    }
  }

  const env: Record<string, string> = {
    FM_DATA_DIR: '/fedimintd',
    FM_BITCOIN_NETWORK: 'bitcoin',
    FM_BIND_UI: `0.0.0.0:${uiPort}`,
    // Unset, fedimintd serves the dashboard with no login form at all.
    FM_PASSWORD_UI: guardianPassword,
    FM_ENABLE_IROH: 'true',
    // Disable Arti's fs-mistrust permission checks. These invoke
    // getpwuid/getpwnam via libc, which reads /etc/passwd. The Dockerfile
    // materializes the upstream's /etc/passwd symlink, but this is a
    // defense-in-depth in case SubContainer layer extraction ever misses
    // the materialized file.
    FS_MISTRUST_DISABLE_PERMISSIONS_CHECKS: 'true',
  }

  let mounts = sdk.Mounts.of()
    .mountVolume({
      volume: sdk.volumes.main,
      subpath: null,
      mountpoint: '/start-os',
      readonly: false,
    })
    .mountVolume({
      volume: sdk.volumes.fedimintd,
      subpath: null,
      mountpoint: '/fedimintd',
      readonly: false,
    })

  if (bitcoinBackend.type === 'bitcoind') {
    mounts = mounts.mountDependency<typeof bitcoinManifest>({
      dependencyId: 'bitcoind',
      volumeId: rpcVolumeId,
      subpath: null,
      mountpoint: '/mnt/bitcoin',
      readonly: true,
    })
  } else {
    env.FM_ESPLORA_URL = bitcoinBackend.url
  }

  const fedimintdSubc = sdk.SubContainer.of(
    effects,
    { imageId: 'fedimintd' },
    mounts,
    'fedimintd-sub',
  )

  if (bitcoinBackend.type === 'bitcoind') {
    // bitcoind's RPC bridge address. The mapped string only changes when the
    // assigned port does, so this .const() heals on bitcoind
    // install/uninstall/port-change and never restarts on bitcoind updates.
    // null => bitcoind not yet on the internal network (the cookie read below
    // would fail anyway); .const() re-fires and heals once it appears.
    const bitcoindAddr = await sdk.host
      .getBridgeAddress(effects, {
        packageId: 'bitcoind',
        hostId: rpcHostId,
        internalPort: rpcPort,
        ssl: false,
      })
      .const()
    if (!bitcoindAddr) {
      throw new Error(
        i18n('Bitcoin is not yet reachable on the internal network'),
      )
    }
    // Re-read (and restart) only when bitcoind writes a replacement cookie —
    // an absent cookie means bitcoind is down, and restarting then throws
    // below rather than picking up credentials that do not exist yet.
    const rootfs = await fedimintdSubc.rootfs
    const cookieRaw = await FileHelper.string(
      `${rootfs}/mnt/bitcoin/${rpcCookieName}`,
    )
      .read(
        (cookie) => cookie,
        (prev, next) => next === null || prev === next,
      )
      .const(effects)
    if (!cookieRaw) {
      throw new Error(i18n('Bitcoind cookie is missing'))
    }
    const cookie = cookieRaw.trim()
    const sep = cookie.indexOf(':')
    if (sep < 0) {
      throw new Error(i18n('Bitcoind cookie is malformed'))
    }
    env.FM_BITCOIND_URL = `http://${bitcoindAddr}`
    env.FM_BITCOIND_USERNAME = cookie.slice(0, sep)
    env.FM_BITCOIND_PASSWORD = cookie.slice(sep + 1)
  }

  return sdk.Daemons.of(effects).addDaemon('fedimintd', {
    subcontainer: fedimintdSubc,
    exec: {
      command: ['fedimintd', '--data-dir', '/fedimintd/'],
      env,
    },
    ready: {
      display: i18n('Guardian Dashboard'),
      fn: () =>
        sdk.healthCheck.checkPortListening(effects, uiPort, {
          successMessage: i18n('The guardian dashboard is ready'),
          errorMessage: i18n('The guardian dashboard is not ready'),
        }),
    },
    requires: [],
  })
})
