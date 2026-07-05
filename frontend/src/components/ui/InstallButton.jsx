import Swal from 'sweetalert2';
import { useInstallPrompt } from '../../utils/pwa.js';

/**
 * InstallButton — tombol pasang aplikasi (PWA).
 * - `always=false` (default): hanya tampil bila browser mendukung install prompt.
 * - `always=true`: selalu tampil; bila prompt tak tersedia (mis. iOS), tampilkan panduan manual.
 */
export default function InstallButton({ variant = 'brand', className = '', always = false, label = 'Install Aplikasi' }) {
  const { canInstall, installed, promptInstall } = useInstallPrompt();

  if (installed) return null;
  if (!canInstall && !always) return null;

  const cls =
    variant === 'ghost' ? 'btn-ghost' : variant === 'outline' ? 'btn-outline' : 'btn-brand';

  const onClick = async () => {
    if (canInstall) {
      await promptInstall();
      return;
    }
    Swal.fire({
      icon: 'info',
      title: 'Install UrbanRF',
      html: `
        <div style="text-align:left;font-size:14px;line-height:1.6">
          <b>Android (Chrome):</b> menu ⋮ → <b>Add to Home screen / Install app</b>.<br/>
          <b>iPhone (Safari):</b> tombol Share <b>⬆️</b> → <b>Add to Home Screen</b>.<br/>
          <b>Desktop (Chrome/Edge):</b> ikon <b>install</b> di kanan address bar.
        </div>`,
      confirmButtonColor: '#4f6ef7',
      confirmButtonText: 'Mengerti',
      heightAuto: false,
    });
  };

  return (
    <button onClick={onClick} className={`${cls} ${className}`} title="Install aplikasi">
      <i className="bi bi-phone" /> {label}
    </button>
  );
}
