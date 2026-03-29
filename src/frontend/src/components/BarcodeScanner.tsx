import { Button } from "@/components/ui/button";
import { useQRScanner } from "@/qr-code/useQRScanner";
import { Camera, CameraOff, RefreshCw, X } from "lucide-react";
import { useEffect, useRef } from "react";

interface BarcodeScannerProps {
  onScan: (value: string) => void;
  onClose: () => void;
}

export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const {
    qrResults,
    isScanning,
    isActive,
    isSupported,
    error,
    isLoading,
    canStartScanning,
    startScanning,
    stopScanning,
    switchCamera,
    videoRef,
    canvasRef,
  } = useQRScanner({
    facingMode: "environment",
    scanInterval: 150,
    maxResults: 3,
  });

  const lastScanned = useRef("");
  const onScanRef = useRef(onScan);
  const onCloseRef = useRef(onClose);
  onScanRef.current = onScan;
  onCloseRef.current = onClose;

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally run once
  useEffect(() => {
    startScanning();
    return () => {
      stopScanning();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: refs used for stable callbacks
  useEffect(() => {
    if (qrResults.length > 0) {
      const latest = qrResults[0].data;
      if (latest !== lastScanned.current) {
        lastScanned.current = latest;
        onScanRef.current(latest);
        stopScanning();
        onCloseRef.current();
      }
    }
  }, [qrResults]);

  const isMobile =
    /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );

  return (
    <div className="flex flex-col gap-3">
      <div className="relative bg-black rounded-xl overflow-hidden aspect-[4/3]">
        <video
          ref={videoRef}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          playsInline
          muted
        />
        <canvas ref={canvasRef} style={{ display: "none" }} />
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <RefreshCw className="animate-spin text-white" size={28} />
          </div>
        )}
        {isActive && !isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-48 h-48 border-2 border-white/70 rounded-lg relative">
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-white rounded-tl" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-white rounded-tr" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-white rounded-bl" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-white rounded-br" />
              {isScanning && (
                <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-primary/70 animate-pulse" />
              )}
            </div>
          </div>
        )}
      </div>

      {isSupported === false && (
        <p className="text-destructive text-sm text-center">
          Camera not supported on this device.
        </p>
      )}
      {error && (
        <p className="text-destructive text-sm text-center">{error.message}</p>
      )}

      <div className="flex gap-2">
        {!isActive ? (
          <Button
            type="button"
            onClick={() => startScanning()}
            disabled={!canStartScanning}
            className="flex-1 rounded-pill bg-primary text-primary-foreground"
          >
            <Camera size={16} className="mr-2" /> Start Camera
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() => stopScanning()}
            variant="outline"
            className="flex-1 rounded-pill"
          >
            <CameraOff size={16} className="mr-2" /> Stop
          </Button>
        )}
        {isMobile && isActive && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => switchCamera()}
            disabled={isLoading}
            className="rounded-pill"
          >
            <RefreshCw size={16} />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onClose}
          className="rounded-pill"
        >
          <X size={16} />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Point camera at product barcode to auto-scan
      </p>
    </div>
  );
}
