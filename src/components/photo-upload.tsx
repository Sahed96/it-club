"use client";

import { useRef, useState } from "react";
import { FaUpload as Upload, FaTimes as X } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { STR, useLang } from "@/lib/i18n";
import { formatFileSize } from "@/lib/store";
import { cn } from "@/lib/utils";

const MAX_MB = 2;

// Photo upload — dashed drop zone (standard + unique): click to pick a
// photo or drag it in. Shows a thumbnail preview, the file name and size,
// and a remove button. The browser's default "Choose File / No file
// chosen" is never shown. The resolution is fixed automatically later
// (canvas resize in lib/store) — the user never picks a resolution.
export default function PhotoUpload({
  label,
  required,
  error,
  file,
  preview,
  onChange,
  onError,
}: {
  label: string;
  required?: boolean;
  error?: string;
  file?: File;
  preview?: string;
  onChange: (file: File | undefined) => void;
  onError?: (msg: string) => void;
}) {
  const { t } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function accept(f: File | undefined) {
    if (!f) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      onError?.(t(STR.apply.errPhotoType));
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      onError?.(t(STR.apply.errPhotoSize));
      return;
    }
    onError?.("");
    onChange(f);
  }

  return (
    <div className="field">
      <label>
        {label} {required && <span className="req">*</span>}
      </label>
      <div
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-invalid={Boolean(error)}
        className={cn("dropzone", dragging && "dragging", error && "dropzone-error")}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept(e.dataTransfer.files?.[0]);
        }}
      >
        {file && preview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt={t(STR.apply.photoPreview)} className="dz-thumb" />
            <div className="min-w-0 flex-1">
              <p className="dz-name">{file.name}</p>
              <p className="dz-size">{formatFileSize(file.size)}</p>
              <p className="dz-max">{t(STR.apply.dropMax)}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="dz-remove shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                onChange(undefined);
              }}
            >
              <X className="h-4 w-4" /> {t(STR.apply.dropRemove)}
            </Button>
          </>
        ) : (
          <>
            <span className="dz-icon">
              <Upload className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="dz-title">{t(STR.apply.dropTitle)}</p>
              <p className="dz-max">{t(STR.apply.dropMax)}</p>
            </div>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-hidden
          tabIndex={-1}
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      <p className="err">{error || ""}</p>
    </div>
  );
}
