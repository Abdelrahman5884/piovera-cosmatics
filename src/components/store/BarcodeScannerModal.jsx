import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Keyboard,
  RefreshCw,
  AlertCircle,
  ScanBarcode,
  CheckCircle2,
  SwitchCamera,
} from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { useLanguage } from '../../context/LanguageContext';

export default function BarcodeScannerModal({
  isOpen,
  onClose,
  onDetected,
  expectedOrderCode = '',
}) {
  const { dict } = useLanguage();
  const s = dict.scanner;

  const readerId = `piovera-barcode-reader-${useId().replace(/:/g, '')}`;
  const fileScannerId = `piovera-file-reader-${useId().replace(/:/g, '')}`;

  const [mode, setMode] = useState('camera'); // 'camera' | 'image' | 'manual'
  const [cameraState, setCameraState] = useState('idle'); // 'idle' | 'starting' | 'active' | 'error'
  const [cameraError, setCameraError] = useState('');
  const [cameras, setCameras] = useState([]);
  const [cameraIdx, setCameraIdx] = useState(0);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState('');
  const [manualValue, setManualValue] = useState('');

  const scannerRef = useRef(null);
  const detectedLockRef = useRef(false);
  const fileInputRef = useRef(null);
  const manualInputRef = useRef(null);

  const stopCamera = useCallback(async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (!instance) return;
    try {
      const state = instance.getState?.();
      // Html5QrcodeScannerState: SCANNING = 2, PAUSED = 3
      if (state === 2 || state === 3) {
        await instance.stop();
      }
    } catch {
      // Ignore stop errors if stream already ended
    }
    try {
      await instance.clear();
    } catch {
      // Ignore clear errors
    }
  }, []);

  const emitDetection = useCallback(
    async (decodedText, sourceMethod = 'barcode_scan') => {
      if (detectedLockRef.current) return;
      const clean = String(decodedText || '').trim();
      if (!clean) return;
      detectedLockRef.current = true;
      await stopCamera();
      onDetected?.(clean, sourceMethod);
    },
    [onDetected, stopCamera]
  );

  const startCamera = useCallback(
    async (preferredDeviceIdx = 0) => {
      await stopCamera();
      if (!isOpen) return;

      setCameraState('starting');
      setCameraError('');
      detectedLockRef.current = false;

      try {
        const mod = await import('html5-qrcode');
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = mod;

        const targetEl = document.getElementById(readerId);
        if (!targetEl) return;

        const formatsToSupport = [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.CODE_93,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.ITF,
        ].filter((f) => f !== undefined);

        const scanner = new Html5Qrcode(readerId, {
          formatsToSupport,
          verbose: false,
          experimentalFeatures: { useBarCodeDetectorIfSupported: true },
        });
        scannerRef.current = scanner;

        let cameraConfig = { facingMode: 'environment' };
        try {
          const devices = await Html5Qrcode.getCameras();
          if (Array.isArray(devices) && devices.length > 0) {
            setCameras(devices);
            if (preferredDeviceIdx > 0 && devices[preferredDeviceIdx]) {
              cameraConfig = devices[preferredDeviceIdx].id;
            } else {
              const backCam = devices.find((d) =>
                /back|rear|environment/i.test(d.label || '')
              );
              if (backCam) {
                cameraConfig = backCam.id;
                const foundIdx = devices.indexOf(backCam);
                if (foundIdx >= 0) setCameraIdx(foundIdx);
              } else {
                cameraConfig = devices[0].id;
              }
            }
          }
        } catch {
          // Fall back to facingMode: environment
        }

        await scanner.start(
          cameraConfig,
          {
            fps: 14,
            qrbox: (viewfinderWidth, viewfinderHeight) => {
              const w = Math.max(220, Math.min(360, Math.floor(viewfinderWidth * 0.88)));
              const h = Math.max(100, Math.min(165, Math.floor(viewfinderHeight * 0.44)));
              return { width: w, height: h };
            },
            aspectRatio: 1.333,
          },
          (decodedText) => {
            emitDetection(decodedText, 'barcode_scan');
          },
          () => {
            // Per-frame non-match callback (intentionally silent)
          }
        );

        setCameraState('active');
      } catch (err) {
        await stopCamera();
        setCameraState('error');
        setCameraError(err?.message ? s.cameraPermissionError : s.cameraPermissionError);
      }
    },
    [emitDetection, isOpen, readerId, s.cameraPermissionError, stopCamera]
  );

  // Start / stop camera when modal opens or tab changes
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setMode('camera');
      setManualValue('');
      setImageError('');
      setCameraError('');
      detectedLockRef.current = false;
      return undefined;
    }

    if (mode === 'camera') {
      const timer = window.setTimeout(() => {
        startCamera(0);
      }, 180);
      return () => {
        window.clearTimeout(timer);
        stopCamera();
      };
    }

    stopCamera();
    if (mode === 'manual') {
      const t = window.setTimeout(() => manualInputRef.current?.focus(), 100);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [isOpen, mode, startCamera, stopCamera]);

  const handleSwitchCamera = () => {
    if (cameras.length < 2) return;
    const nextIdx = (cameraIdx + 1) % cameras.length;
    setCameraIdx(nextIdx);
    startCamera(nextIdx);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImageBusy(true);
    setImageError('');

    try {
      const mod = await import('html5-qrcode');
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = mod;
      const formatsToSupport = [
        Html5QrcodeSupportedFormats.QR_CODE,
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.CODE_39,
        Html5QrcodeSupportedFormats.EAN_13,
      ].filter((f) => f !== undefined);

      const fileScanner = new Html5Qrcode(fileScannerId, {
        formatsToSupport,
        verbose: false,
      });

      const decoded = await fileScanner.scanFile(file, false);
      try {
        fileScanner.clear();
      } catch {
        // Ignore clear error
      }
      await emitDetection(decoded, 'barcode_scan');
    } catch {
      setImageError(s.imageDecodeError);
    } finally {
      setImageBusy(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const clean = manualValue.trim();
    if (!clean) return;
    emitDetection(clean, 'manual_code');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-lg"
      title={expectedOrderCode ? `${s.title} (${expectedOrderCode})` : s.title}
      subtitle={s.subtitle}
    >
      <div className="p-4 sm:p-6 space-y-4">
        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-[#EEF7FB] border border-[#DCEBF2] p-1">
          {[
            { id: 'camera', label: s.cameraTab, icon: Camera },
            { id: 'image', label: s.imageTab, icon: ImageIcon },
            { id: 'manual', label: s.manualTab, icon: Keyboard },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setImageError('');
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] sm:text-xs font-extrabold transition-all ${
                  active
                    ? 'bg-[#0B1622] text-[#38C6F0] shadow-xs'
                    : 'text-[#475569] hover:text-[#0B1622]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Hidden scratch target for file-based barcode decoding */}
        <div id={fileScannerId} className="hidden" aria-hidden="true" />

        {/* LIVE CAMERA MODE */}
        {mode === 'camera' && (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-2xl bg-[#07111C] border border-[#00B2E3]/40 min-h-[260px] flex items-center justify-center">
              <div id={readerId} className="w-full" />

              {cameraState === 'starting' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#07111C]/90 text-white p-6 text-center">
                  <div className="w-9 h-9 rounded-full border-2 border-[#38C6F0]/30 border-t-[#38C6F0] animate-spin" />
                  <p className="text-xs font-bold text-[#B8D4E6]">{s.startingCamera}</p>
                </div>
              )}

              {cameraState === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#07111C] text-white p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#BE123C]/20 border border-[#FB7185]/40 text-[#FDA4AF] flex items-center justify-center">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#DCEAF2] leading-relaxed max-w-sm">
                    {cameraError || s.cameraPermissionError}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <Button variant="gold" size="sm" onClick={() => startCamera(cameraIdx)}>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{s.retryCamera}</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setMode('image')}>
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{s.imageTab}</span>
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => setMode('manual')}>
                      <Keyboard className="w-3.5 h-3.5" />
                      <span>{s.manualTab}</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {cameraState === 'active' && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#E6F7FC] border border-[#B6E6F6] px-3.5 py-2.5 text-xs font-bold text-[#0F3D5E]">
                <span className="inline-flex items-center gap-2">
                  <ScanBarcode className="w-4 h-4 text-[#008BB8] shrink-0" />
                  <span>{s.pointAtBarcode}</span>
                </span>
                {cameras.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#B6E6F6] px-2.5 py-1 text-[11px] font-extrabold text-[#008BB8] hover:bg-[#F6FAFD] shrink-0"
                  >
                    <SwitchCamera className="w-3.5 h-3.5" />
                    <span>{s.switchCamera}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* IMAGE UPLOAD SCAN MODE */}
        {mode === 'image' && (
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={imageBusy}
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-[#9ADDF2] hover:border-[#00B2E3] bg-white hover:bg-[#F6FAFD] p-8 text-center transition-colors disabled:opacity-60"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#E6F7FC] text-[#008BB8] mx-auto flex items-center justify-center">
                {imageBusy ? (
                  <div className="w-5 h-5 rounded-full border-2 border-[#00B2E3]/30 border-t-[#00B2E3] animate-spin" />
                ) : (
                  <ImageIcon className="w-6 h-6" />
                )}
              </div>
              <p className="mt-3 text-sm font-extrabold text-[#0B1622]">
                {imageBusy ? s.scanningImage : s.uploadBtnTitle}
              </p>
              <p className="mt-1 text-xs text-[#64748B]">{s.uploadBtnSub}</p>
            </button>

            {imageError && (
              <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-3 text-xs font-bold text-[#991B1B] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{imageError}</span>
              </div>
            )}
          </div>
        )}

        {/* USB BARCODE SCANNER / QUICK MANUAL CODE MODE */}
        {mode === 'manual' && (
          <form onSubmit={handleManualSubmit} className="space-y-3.5 text-start">
            <label htmlFor="barcode-manual-input" className="block text-xs font-bold text-[#0B1622]">
              {s.manualLabel}
            </label>
            <input
              id="barcode-manual-input"
              name="barcodeCode"
              ref={manualInputRef}
              type="text"
              dir="ltr"
              value={manualValue}
              onChange={(e) => setManualValue(e.target.value)}
              placeholder={s.manualPlaceholder}
              className="w-full rounded-xl border border-[#C6DFEC] bg-white px-4 py-3 text-sm font-mono font-bold tracking-wider text-center text-[#0B1622] focus:outline-none focus:ring-2 focus:ring-[#00B2E3]/45"
            />
            <Button
              type="submit"
              variant="gold"
              size="md"
              disabled={!manualValue.trim()}
              className="w-full min-h-[46px]"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{s.manualSubmit}</span>
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
}
