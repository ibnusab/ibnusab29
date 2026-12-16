export type BlueprintVariant =
  | 'web-martabak'
  | 'web-coffe'
  | 'web-geprek'
  | 'mobile-restaurant'
  | 'desktop-mahasiswa'
  | 'web-karyawan'
  | 'desktop-tokobuku';

export type BlueprintPreviewLayout =
  | 'cover'
  | 'desktop-contain'
  | 'portrait'
  | 'square';

const VARIANT_META: Record<
  BlueprintVariant,
  { code: string; accent: string; tag: string }
> = {
  'web-martabak': { code: 'BP-01 · WEB UMKM', accent: '#68BFFF', tag: 'BOOTSTRAP 5 · PHP' },
  'web-coffe': { code: 'BP-02 · WEB ORDER', accent: '#38BDF8', tag: 'BOOTSTRAP 5 · MYSQL' },
  'web-geprek': { code: 'BP-03 · WEB POS', accent: '#68BFFF', tag: 'UMKM · ONLINE' },
  'mobile-restaurant': { code: 'BP-04 · MOBILE APK', accent: '#34D399', tag: 'FLUTTER · SUPABASE' },
  'desktop-mahasiswa': { code: 'BP-05 · WIN DESKTOP', accent: '#A78BFA', tag: 'VS 2022 · DESKTOP' },
  'web-karyawan': { code: 'BP-06 · WEB HRIS', accent: '#60A5FA', tag: 'ADMIN & LOGIN VIEW' },
  'desktop-tokobuku': { code: 'BP-07 · JAVA 5-BRANCH', accent: '#F59E0B', tag: 'JFORM · JTABLE' },
};

function BlueprintGridOverlay({
  accent,
  gridId,
  isDetail,
  code,
  tag,
}: {
  accent: string;
  gridId: string;
  isDetail: boolean;
  code: string;
  tag: string;
}) {
  return (
    <svg
      viewBox="0 0 320 180"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
          <path
            d="M 16 0 L 0 0 0 16"
            fill="none"
            stroke="#68BFFF"
            strokeOpacity={isDetail ? '0.14' : '0.18'}
            strokeWidth="0.6"
          />
        </pattern>
      </defs>

      <rect width="320" height="180" fill={`url(#${gridId})`} />

      {/* Outer blueprint registration frame & corner marks */}
      <rect
        x="8"
        y="8"
        width="304"
        height="164"
        fill="none"
        stroke={accent}
        strokeOpacity="0.34"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />
      <path
        d="M 8 20 L 8 8 L 20 8 M 300 8 L 312 8 L 312 20 M 8 160 L 8 172 L 20 172 M 300 172 L 312 172 L 312 160"
        fill="none"
        stroke={accent}
        strokeWidth="1.4"
        strokeOpacity="0.82"
      />

      {isDetail && (
        <g
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontSize="8"
          fill={accent}
          fillOpacity="0.9"
        >
          <text x="16" y="19">
            {code}
          </text>
          <text x="304" y="167" textAnchor="end">
            {tag}
          </text>
        </g>
      )}
    </svg>
  );
}

function BlueprintTintedImage({
  src,
  alt,
  fit = 'cover',
  className = '',
}: {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
  className?: string;
}) {
  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#060D1A] ${className}`}>
      <img
        src={src}
        alt={alt}
        className={`h-full w-full grayscale contrast-[1.15] brightness-[0.8] opacity-90 ${
          fit === 'contain' ? 'object-contain' : 'object-cover object-top'
        }`}
        draggable={false}
      />
      {/* Harmonize screenshot colors into the deep navy & cyan blueprint palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#1B5799] mix-blend-multiply"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#378BFF]/20 mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(6,13,26,0.92)]"
      />
    </div>
  );
}

export function ProjectBlueprint({
  variant,
  title,
  previewImage,
  secondaryPreviewImage,
  previewLayout = 'cover',
  mode = 'thumb',
}: {
  variant: BlueprintVariant;
  title: string;
  previewImage?: string;
  secondaryPreviewImage?: string;
  previewLayout?: BlueprintPreviewLayout;
  mode?: 'thumb' | 'detail';
}) {
  const { code, accent, tag } = VARIANT_META[variant];
  const isDetail = mode === 'detail';
  const gridId = `bp-grid-${variant}-${mode}`;

  if (previewImage) {
    return (
      <div
        className="relative h-full w-full overflow-hidden bg-[#060D1A] select-none"
        role="img"
        aria-label={`Blueprint design view of ${title}`}
      >
        {/* Framed Blueprint-Harmonized Screenshot(s) */}
        {isDetail && secondaryPreviewImage ? (
          <div className="absolute inset-x-[4.5%] top-[12.5%] bottom-[11.5%] grid grid-cols-2 items-center gap-2.5 sm:gap-4">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[5px] border border-[#68BFFF]/40 bg-[#060D1A]">
              <BlueprintTintedImage
                src={previewImage}
                alt={`${title} admin dashboard UI preview`}
                fit="contain"
              />
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[5px] border border-[#68BFFF]/40 bg-[#060D1A]">
              <BlueprintTintedImage
                src={secondaryPreviewImage}
                alt={`${title} login UI preview`}
                fit="contain"
              />
            </div>
          </div>
        ) : isDetail && previewLayout === 'portrait' ? (
          <div className="absolute inset-x-[4.5%] top-[12.5%] bottom-[11.5%] flex items-center justify-center">
            <div className="relative aspect-[9/19.5] h-full max-w-full overflow-hidden rounded-[14px] border border-[#68BFFF]/55 bg-[#060D1A] p-1 shadow-[0_0_24px_rgba(104,191,255,0.12)]">
              <div className="h-full w-full overflow-hidden rounded-[10px]">
                <BlueprintTintedImage
                  src={previewImage}
                  alt={`${title} mobile UI preview`}
                  fit="contain"
                />
              </div>
            </div>
          </div>
        ) : isDetail && previewLayout === 'square' ? (
          <div className="absolute inset-x-[4.5%] top-[12.5%] bottom-[11.5%] flex items-center justify-center">
            <div className="relative aspect-square h-full max-w-full overflow-hidden rounded-[5px] border border-[#68BFFF]/40 bg-[#060D1A]">
              <BlueprintTintedImage
                src={previewImage}
                alt={`${title} UI preview`}
                fit="contain"
              />
            </div>
          </div>
        ) : isDetail && previewLayout === 'desktop-contain' ? (
          <div className="absolute inset-x-[4.5%] top-[12.5%] bottom-[11.5%] flex items-center justify-center">
            <div className="relative aspect-video h-full max-w-full overflow-hidden rounded-[5px] border border-[#68BFFF]/40 bg-[#060D1A]">
              <BlueprintTintedImage
                src={previewImage}
                alt={`${title} desktop UI preview`}
                fit="contain"
              />
            </div>
          </div>
        ) : (
          <div
            className={
              isDetail
                ? 'absolute inset-x-[4.5%] top-[12.5%] bottom-[11.5%]'
                : 'absolute inset-1'
            }
          >
            <div className="relative h-full w-full overflow-hidden rounded-[5px] border border-[#68BFFF]/35">
              <BlueprintTintedImage src={previewImage} alt={`${title} UI preview`} />
            </div>
          </div>
        )}

        {/* Crisp cyan blueprint grid & technical registration marks on top */}
        <BlueprintGridOverlay
          accent={accent}
          gridId={gridId}
          isDetail={isDetail}
          code={code}
          tag={tag}
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 320 180"
      className="h-full w-full select-none"
      role="img"
      aria-label={`Blueprint and design wireframe for ${code}`}
    >
      <defs>
        <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
          <path
            d="M 16 0 L 0 0 0 16"
            fill="none"
            stroke="#68BFFF"
            strokeOpacity={isDetail ? '0.12' : '0.16'}
            strokeWidth="0.6"
          />
        </pattern>
      </defs>

      {/* Deep blueprint background */}
      <rect width="320" height="180" fill="#060D1A" />
      <rect width="320" height="180" fill={`url(#${gridId})`} />

      {/* Outer blueprint registration frame & corner marks */}
      <rect
        x="8"
        y="8"
        width="304"
        height="164"
        fill="none"
        stroke={accent}
        strokeOpacity="0.28"
        strokeWidth="0.9"
        strokeDasharray="3 3"
      />
      <path
        d="M 8 20 L 8 8 L 20 8 M 300 8 L 312 8 L 312 20 M 8 160 L 8 172 L 20 172 M 300 172 L 312 172 L 312 160"
        fill="none"
        stroke={accent}
        strokeWidth="1.4"
        strokeOpacity="0.7"
      />

      {variant === 'mobile-restaurant' && (
        <g>
          <rect x="28" y="42" width="78" height="44" rx="4" fill="#0B162B" stroke={accent} strokeOpacity="0.45" strokeDasharray="3 2" />
          <rect x="28" y="98" width="78" height="44" rx="4" fill="#0B162B" stroke={accent} strokeOpacity="0.45" />
          <line x1="106" y1="64" x2="128" y2="64" stroke={accent} strokeOpacity="0.6" strokeWidth="1.2" />
          <line x1="106" y1="120" x2="128" y2="120" stroke={accent} strokeOpacity="0.6" strokeWidth="1.2" />

          <rect x="128" y="20" width="66" height="140" rx="10" fill="#0B162B" stroke={accent} strokeOpacity="0.85" strokeWidth="1.4" />
          <rect x="150" y="26" width="22" height="3" rx="1.5" fill={accent} fillOpacity="0.5" />
          <rect x="136" y="36" width="50" height="24" rx="4" fill={accent} fillOpacity="0.2" stroke={accent} strokeOpacity="0.5" strokeWidth="0.8" />
          <rect x="136" y="66" width="50" height="20" rx="3" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="136" y="92" width="50" height="20" rx="3" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="136" y="122" width="50" height="16" rx="4" fill={accent} fillOpacity="0.35" stroke={accent} strokeOpacity="0.8" strokeWidth="0.9" />

          <line x1="194" y1="90" x2="216" y2="90" stroke={accent} strokeOpacity="0.6" strokeWidth="1.2" />
          <rect x="216" y="48" width="76" height="84" rx="5" fill="#0B162B" stroke={accent} strokeOpacity="0.6" strokeWidth="1.1" />
          <ellipse cx="254" cy="70" rx="22" ry="7" fill={accent} fillOpacity="0.18" stroke={accent} strokeOpacity="0.7" strokeWidth="1" />
          <path d="M 232 70 V 104 C 232 108 276 108 276 104 V 70" fill="none" stroke={accent} strokeOpacity="0.7" strokeWidth="1" />
          <line x1="232" y1="87" x2="276" y2="87" stroke={accent} strokeOpacity="0.35" strokeWidth="0.9" />
        </g>
      )}

      {variant === 'desktop-mahasiswa' && (
        <g>
          <rect x="26" y="24" width="268" height="132" rx="4" fill="#0B162B" stroke={accent} strokeOpacity="0.7" strokeWidth="1.3" />
          <rect x="26" y="24" width="268" height="18" rx="4" fill={accent} fillOpacity="0.16" />
          <line x1="26" y1="42" x2="294" y2="42" stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
          <rect x="36" y="52" width="96" height="92" rx="3" fill="#0E1D38" stroke={accent} strokeOpacity="0.45" strokeWidth="0.9" />
          <rect x="44" y="62" width="80" height="12" rx="2" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="44" y="80" width="80" height="12" rx="2" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="44" y="98" width="80" height="12" rx="2" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="44" y="118" width="37" height="14" rx="2" fill={accent} fillOpacity="0.35" />
          <rect x="87" y="118" width="37" height="14" rx="2" fill={accent} fillOpacity="0.2" />
          <rect x="142" y="52" width="142" height="92" rx="3" fill="#0E1D38" stroke={accent} strokeOpacity="0.45" strokeWidth="0.9" />
          <line x1="142" y1="68" x2="284" y2="68" stroke={accent} strokeOpacity="0.5" strokeWidth="1" />
          <line x1="142" y1="87" x2="284" y2="87" stroke={accent} strokeOpacity="0.22" strokeWidth="0.9" />
          <line x1="142" y1="106" x2="284" y2="106" stroke={accent} strokeOpacity="0.22" strokeWidth="0.9" />
          <line x1="142" y1="125" x2="284" y2="125" stroke={accent} strokeOpacity="0.22" strokeWidth="0.9" />
          <line x1="196" y1="52" x2="196" y2="144" stroke={accent} strokeOpacity="0.22" strokeWidth="0.9" />
        </g>
      )}

      {variant === 'desktop-tokobuku' && (
        <g>
          <rect x="24" y="22" width="272" height="136" rx="4" fill="#0B162B" stroke={accent} strokeOpacity="0.7" strokeWidth="1.2" />
          <rect x="34" y="32" width="46" height="14" rx="2" fill={accent} fillOpacity="0.32" stroke={accent} strokeOpacity="0.8" strokeWidth="0.8" />
          <rect x="85" y="32" width="46" height="14" rx="2" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="136" y="32" width="46" height="14" rx="2" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="187" y="32" width="46" height="14" rx="2" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="238" y="32" width="46" height="14" rx="2" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />

          <rect x="34" y="54" width="250" height="32" rx="3" fill="#0E1D38" stroke={accent} strokeOpacity="0.4" strokeWidth="0.9" />
          <rect x="42" y="62" width="72" height="14" rx="2" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="122" y="62" width="72" height="14" rx="2" fill={accent} fillOpacity="0.14" stroke={accent} strokeOpacity="0.4" strokeWidth="0.8" />
          <rect x="202" y="62" width="72" height="14" rx="2" fill={accent} fillOpacity="0.3" />

          <rect x="34" y="94" width="250" height="54" rx="3" fill="#0E1D38" stroke={accent} strokeOpacity="0.5" strokeWidth="1" />
          <line x1="34" y1="108" x2="284" y2="108" stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
          <line x1="34" y1="122" x2="284" y2="122" stroke={accent} strokeOpacity="0.22" strokeWidth="0.9" />
          <line x1="34" y1="136" x2="284" y2="136" stroke={accent} strokeOpacity="0.22" strokeWidth="0.9" />
          <line x1="112" y1="94" x2="112" y2="148" stroke={accent} strokeOpacity="0.25" strokeWidth="0.9" />
          <line x1="198" y1="94" x2="198" y2="148" stroke={accent} strokeOpacity="0.25" strokeWidth="0.9" />
        </g>
      )}

      {isDetail && (
        <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="8" fill={accent} fillOpacity="0.82">
          <text x="16" y="19">{code}</text>
          <text x="304" y="167" textAnchor="end">{tag}</text>
        </g>
      )}
    </svg>
  );
}
