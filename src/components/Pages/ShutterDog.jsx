import { memo, useEffect, useRef, useState } from "react";
import "./ShutterDog.css";

function SeatedDog({ wagging }) {
  return (
    <>
      {/* The tail sweeps up behind the haunch, with feathering along the underside. */}
      <path className={wagging ? "shutter-dog-wag" : undefined} fill="#a48d79" d="M164 195C193 213 226 202 238 174
        Q246 152 261 145Q256 159 258 171Q260 185 250 197L257 194
        Q249 212 230 218L238 219Q222 231 202 229L208 234Q181 237 162 224Z" />

      {/* Far foreleg lifting towards the glass. */}
      <g className="shutter-dog-reach">
        <path fill="#f3eee6" d="M79 137C77 155 72 169 56 172L28 178
          Q26 191 15 192Q8 192 9 186L12 173Q13 167 22 165L44 157Q51 154 60 128Z" />
        <path d="M11 190Q15 188 16 184" strokeWidth="2" />
      </g>

      {/* Back, flank and the folded hind leg. */}
      <path fill="#a48d79" d="M94 47C110 68 111 82 126 99C145 120 145 137 161 160
        C181 189 187 219 169 237Q160 245 136 244L119 237L89 178L64 139Z" />
      <path fill="#d2c3ae" stroke="none" d="M116 94C119 118 143 121 139 143
        Q129 134 121 137Q124 115 107 117Z
        M152 157C148 171 165 177 164 196Q171 191 171 185Q166 169 152 157Z" />
      <path fill="#d2c3ae" d="M154 180C136 154 102 155 105 185Q107 207 139 225
        L123 229Q130 236 130 249H144Q163 249 169 237" />
      <path fill="#a48d79" stroke="none" d="M109 179C111 165 127 164 132 175
        Q126 175 126 186Q116 181 112 193Q108 187 109 179Z
        M141 190Q159 204 149 218Q148 209 139 208Q146 201 141 190Z" />
      <path fill="#f8f5ee" d="M123 229L114 231C103 231 96 239 98 245Q98 249 106 249H130" />
      <path d="M108 249Q108 244 111 242" strokeWidth="2" />

      {/* White bib, mottled shoulder and near foreleg. */}
      <path fill="#f8f5ee" d="M98 54L59 58C65 94 45 100 49 134Q52 157 75 169L94 174
        C109 164 124 159 128 140Q133 117 119 92Q110 76 98 54" stroke="none" />
      <path fill="#cec1af" stroke="none" d="M65 63L97 48Q103 66 117 91
        C101 82 98 111 79 104Q84 95 65 82Z" />
      <path d="M59 64C62 94 45 100 49 134Q52 157 75 169" />
      <path fill="#cec1af" d="M65 139C62 155 72 172 72 187L70 223Q78 226 87 223L91 185
        C92 169 109 155 104 133" />
      <path fill="#a48d79" stroke="none" d="M71 125C86 129 84 110 104 112Q97 123 107 128
        Q97 130 101 142Q88 135 89 148Q76 151 76 139Q67 138 71 125Z
        M72 161Q80 166 88 158Q79 172 86 182Q76 180 72 161Z
        M76 207Q76 197 87 193Q82 199 84 211Z" />
      <path fill="#f8f5ee" d="M70 223Q70 234 64 239Q49 242 50 251Q50 255 57 255H81
        Q88 255 87 247L86 231L87 223" />
      <path d="M61 254Q61 249 64 247" strokeWidth="2" />
      <path d="M58 83Q84 84 104 65L107 72Q87 91 57 90Z" fill="#98766b" strokeWidth="2.5" />
      <circle cx="62" cy="94" r="4" fill="#d2b486" strokeWidth="2" />
    </>
  );
}

function Head() {
  return (
    <g className="shutter-dog-head">
      <path className="shutter-dog-ear" fill="#ad9986" d="M77 22Q71 10 57 10
        Q48 10 42 6Q44 21 61 27Z" />
      <path fill="#cec1af" d="M97 55Q100 40 91 28C82 13 54 14 46 30
        L41 38L15 45Q10 46 13 54Q19 66 37 66L59 67Q77 78 97 55" stroke="none" />
      <path fill="#f8f5ee" stroke="none" d="M60 20Q47 27 48 39Q42 47 44 54
        Q48 62 66 66L59 68L36 66Q18 67 13 54L14 45L41 38Q48 22 60 20Z" />
      <path fill="#a48d79" stroke="none" d="M70 25Q64 34 72 44Q61 43 58 51
        Q48 49 48 39Q50 27 70 25Z" />
      <path d="M87 24C76 14 54 16 46 30L41 38L15 45Q10 46 13 54Q19 66 37 66Q56 65 63 68" />
      <path fill="#886d60" d="M23 44Q22 52 14 54Q5 45 14 44Z" />
      <path d="M17 59L39 58" strokeWidth="2" />
      <path fill="#e4e7df" d="M50 38Q55 32 61 36Q56 43 50 38Z" strokeWidth="1.8" />
      <circle cx="54" cy="36.5" r="2.6" fill="#63564b" stroke="none" />
      <path fill="#ad9986" d="M73 27Q89 16 100 31Q108 44 95 60Q82 56 78 34" />
    </g>
  );
}

export default memo(function ShutterDog({ tailVisible, revealed }) {
  const dog = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.8), { threshold: 0.8 });
    observer.observe(dog.current);
    return () => observer.disconnect();
  }, []);

  return (
    <g ref={dog} className={revealed && inView ? "shutter-dog-alert" : undefined}
      transform="translate(218 150.5) scale(.36)" stroke="#837767" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
      <SeatedDog wagging={tailVisible && inView} />
      <Head />
    </g>
  );
});
