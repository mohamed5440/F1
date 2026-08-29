import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import { Upload, Link as LinkIcon, X } from "lucide-react";
import { handleImageError } from "../utils/text";

interface ImagePickerProps {
  label?: string;
  currentImage: string;
  onImageChange: (imageUrl: string) => void;
}

export default function ImagePicker({
  label = "صورة العنصر",
  currentImage,
  onImageChange,
}: ImagePickerProps) {
  const [activeMode, setActiveMode] = useState<"file" | "url">("file");
  const [urlInput, setUrlInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setErrorMessage(null);
    if (!file.type.startsWith("image/")) {
      setErrorMessage("يرجى اختيار ملف صورة صالح");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        onImageChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleApplyUrl = () => {
    if (!urlInput.trim()) return;
    onImageChange(urlInput.trim());
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="block text-sm font-bold text-brio-green-dark">{label}</label>

      {/* Mode Switcher Tabs */}
      <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl text-xs font-bold text-brio-green-dark">
        <button
          type="button"
          onClick={() => setActiveMode("file")}
          className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeMode === "file"
              ? "bg-white text-brio-green-dark"
              : "text-gray-500 hover:text-brio-green-dark"
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          <span>من الجهاز</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveMode("url")}
          className={`flex-1 py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeMode === "url"
              ? "bg-white text-brio-green-dark"
              : "text-gray-500 hover:text-brio-green-dark"
          }`}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>رابط URL</span>
        </button>
      </div>

      {/* Mode 1: File Upload */}
      {activeMode === "file" && (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${
              isDragging
                ? "border-brio-orange bg-brio-orange/10"
                : "border-black/15 hover:border-brio-green-dark hover:bg-gray-50"
            }`}
          >
            <Upload className="w-6 h-6 text-brio-green-dark/60" />
            <div className="text-center">
              <p className="text-xs font-bold text-brio-green-dark">
                اضغط لاختيار صورة من جهازك
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                أو اسحب واسقط ملف الصورة هنا (PNG, JPG, WEBP)
              </p>
            </div>
          </div>
          {errorMessage && (
            <p className="text-xs text-rose-600 font-bold mt-1.5 px-1">{errorMessage}</p>
          )}
        </div>
      )}

      {/* Mode 2: URL Input */}
      {activeMode === "url" && (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="ضع رابط الصورة هنا (https://...)"
            className="flex-1 border border-black/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brio-green-dark"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="bg-brio-green-dark text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-brio-green-light transition-colors cursor-pointer"
          >
            تطبيق
          </button>
        </div>
      )}

      {/* Current Selected Preview */}
      {currentImage && (
        <div className="mt-1 p-2 bg-gray-50 rounded-xl border border-black/5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={currentImage}
              alt="معاينة"
              onError={handleImageError}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg object-cover border border-black/10 shrink-0 bg-white"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-brio-green-dark truncate">
                تم اختيار الصورة بنجاح
              </span>
              <span className="text-[10px] text-gray-500 truncate dir-ltr">
                {currentImage.startsWith("data:")
                  ? "صورة مرفوعة من الجهاز"
                  : currentImage}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onImageChange("")}
            title="إزالة الصورة"
            className="p-1 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
