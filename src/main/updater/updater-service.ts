import { app } from 'electron'
import type { BrowserWindow } from 'electron'
import type {
  InstallReadiness,
  LinuxPackageInstallInstructions,
  QuitAndInstallAdmission,
  UpdateCheckOptions,
  UpdateStatus
} from '../../shared/updater/update-status-types'
import type {
  RemoteServerUpdateInstallOptions,
  RemoteServerUpdateInstallResult,
  RemoteServerUpdaterSnapshot,
  RemoteServerUpdateSupport
} from '../../shared/remote-runtime/host-catalog/remote-server-update'
import type { ReleaseBuild, ReleaseChannel } from '../../shared/updater/release-channel'
import type { ReleaseBuildListOptions } from './releases/updater-release-build-cache'
import type { UpdaterSetupOptions } from './lifecycle/updater-setup'
import type { UpdateInstallMode } from './lifecycle/updater-state'
import { hasServeUpdateSupervisor } from './serve-update-handoff'
import { setDesktopReportUpdateStatus } from '../orca-profiles/cloud-auth/desktop-client-report'
import { registerUpdaterService } from './updater-service-slot'

// 定制版彻底禁用自动更新与覆盖安装，保留用户原有数据目录不被官方版本替换。
let getMainWindow: () => BrowserWindow | null = () => null
let currentStatus: UpdateStatus = { state: 'not-available', customBuildDisabled: true }
let updateInstallMode: UpdateInstallMode = 'interactive'

function publishStatus(status: UpdateStatus): void {
  currentStatus = status
  const win = getMainWindow()
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) {
    return
  }
  try {
    win.webContents.send('updater:status', status)
  } catch {
    // 窗口关闭竞态下忽略发送失败。
  }
}

setDesktopReportUpdateStatus(() => currentStatus)
registerUpdaterService({
  getUpdateStatus: () => currentStatus,
  isQuittingForUpdate: () => false,
  isNativeUpdateInstallUnderWay: () => false,
  applyTeamPolicyBeforeQuit: () => {},
  applyAutomaticUpdatesSetting: () => {}
})

export function resolveUpdateInstallMode(isServeMode: boolean): UpdateInstallMode {
  if (!isServeMode) {
    return 'interactive'
  }
  return hasServeUpdateSupervisor() ? 'supervised-headless-serve' : 'unsupported-headless-serve'
}

export function getUpdateStatus(): UpdateStatus {
  return currentStatus
}

export function getRemoteServerUpdateSupport(): RemoteServerUpdateSupport {
  return {
    installMode: updateInstallMode,
    automatic: false,
    reason: 'updater-unavailable'
  }
}

export function getRemoteServerUpdaterSnapshot(runtimeId: string): RemoteServerUpdaterSnapshot {
  return {
    appVersion: app.getVersion(),
    runtimeId,
    support: getRemoteServerUpdateSupport(),
    status: currentStatus
  }
}

export function checkForRemoteServerUpdate(
  _runtimeId: string,
  _options?: UpdateCheckOptions
): RemoteServerUpdaterSnapshot {
  throw new Error('remote_update_manual_required')
}

export function downloadRemoteServerUpdate(_runtimeId: string): RemoteServerUpdaterSnapshot {
  throw new Error('remote_update_manual_required')
}

export function installRemoteServerUpdate(
  _runtimeId: string,
  _options?: RemoteServerUpdateInstallOptions
): RemoteServerUpdateInstallResult {
  throw new Error('remote_update_manual_required')
}

export function checkForUpdates(): void {}

export function checkForUpdatesFromMenu(_options?: UpdateCheckOptions): void {
  publishStatus({ state: 'not-available', userInitiated: true, customBuildDisabled: true })
}

export function applyAutomaticUpdatesSetting(): void {}

export function downloadUpdate(): void {}

export function quitAndInstall(): QuitAndInstallAdmission {
  return { accepted: false, reason: 'unsupported-install' }
}

export function getInstallReadiness(_expectedVersion?: string): InstallReadiness {
  return { ok: false, reason: 'unsupported-install' }
}

export async function snoozeRequiredUpdate(): Promise<void> {}

export function isQuittingForUpdate(): boolean {
  return false
}

export function isNativeUpdateInstallUnderWay(): boolean {
  return false
}

export function applyTeamPolicyBeforeQuit(): void {}

export async function getLinuxPackageInstallInstructions(): Promise<LinuxPackageInstallInstructions> {
  return {
    ok: false,
    reason: 'no-package-manager',
    message: 'Auto-updates are disabled in this custom build.'
  }
}

export async function showLinuxPackage(): Promise<void> {}

export async function listAvailableReleaseBuilds(
  _channel: ReleaseChannel,
  _options?: ReleaseBuildListOptions
): Promise<ReleaseBuild[]> {
  return []
}

export function dismissNudge(): void {}

export function dismissAvailableUpdate(): void {}

export function setupAutoUpdater(
  mainWindow: BrowserWindow | null,
  opts?: UpdaterSetupOptions
): void {
  getMainWindow = opts?.getMainWindow ?? (mainWindow ? () => mainWindow : getMainWindow)
  updateInstallMode = opts?.installMode ?? 'interactive'
}
