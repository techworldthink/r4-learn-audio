/* Bilingual dictionary (English + Malayalam) for R4 Acoustics Interactive Lab */
window.R4_I18N = {
  ui: {
    sidebarKicker: {
      en: "BEGINNER'S GUIDE • HOME AUDIO",
      ml: "തുടക്കക്കാർക്കുള്ള ഗൈഡ് • ഹോം ഓഡിയോ",
      dual: "BEGINNER'S GUIDE • തുടക്കക്കാർക്കുള്ള ഗൈഡ്"
    },
    audioOn: { en: "Audio ON", ml: "ശബ്ദം ON", dual: "Audio ON" },
    audioOff: { en: "Audio OFF", ml: "ശബ്ദം OFF", dual: "Audio OFF" },
    studio: { en: "Studio", ml: "സ്റ്റുഡിയോ", dual: "Studio" }
  },
  modules: [
    {
      id: "sound-physics",
      num: "00",
      navTitle: {
        en: "How Speakers Make Sound",
        ml: "സ്പീക്കർ ശബ്ദം എങ്ങനെ ഉണ്ടാക്കുന്നു?",
        dual: "How Speakers Make Sound"
      },
      navSub: {
        en: "Vibration • Air Waves",
        ml: "ശബ്ദം = വായുവിലെ പ്രകമ്പനം",
        dual: "ശബ്ദം = വായുവിലെ പ്രകമ്പനം"
      },
      kicker: {
        en: "00 / 08 • FUNDAMENTALS • R4 ACOUSTICS",
        ml: "00 / 08 • അടിസ്ഥാന കാര്യങ്ങൾ • R4 ACOUSTICS",
        dual: "00 / 08 • FUNDAMENTALS • R4 ACOUSTICS"
      },
      title: {
        en: "How Does a Speaker Create Sound?",
        ml: "സ്പീക്കർ ശബ്ദം എങ്ങനെ ഉണ്ടാക്കുന്നു?",
        dual: "How Does a Speaker Create Sound? / സ്പീക്കർ ശബ്ദം എങ്ങനെ ഉണ്ടാക്കുന്നു?"
      },
      subtitle: {
        en: "Electrical audio signals move the voice coil and cone back and forth, compressing and expanding air molecules into sound waves.",
        ml: "ശബ്ദം = വായുവിലെ പ്രകമ്പനം. സ്പീക്കർ കോൺ മുന്നോട്ടും പിന്നോട്ടും ചലിക്കുമ്പോൾ വായുവിൽ കമ്പനങ്ങൾ (Compression & Rarefaction) ഉണ്ടാകുന്നു.",
        dual: "Sound = Vibration in air. Speaker cone vibration creates alternating air compressions and rarefactions that travel to your ears."
      },
      mlLine: "ശബ്ദം = വായുവിലെ പ്രകമ്പനം • അടിസ്ഥാനത്തിൽ നിന്ന് പ്രായോഗിക കാര്യങ്ങളിലേക്ക്",
      notes: [
        {
          type: "tip",
          title: { en: "1. Voice Coil & Magnet", ml: "1. വോയിസ് കോയിലും കാന്തവും", dual: "1. Voice Coil & Magnet" },
          body: {
            en: "AC current from the amplifier creates a changing magnetic field, pushing and pulling the speaker cone.",
            ml: "ആംപ്ലിഫയറിൽ നിന്നുള്ള സിഗ്നൽ വോയിസ് കോയിലിൽ എത്തുമ്പോൾ കാന്തിക ബലം മൂലം കോൺ ചലിക്കുന്നു.",
            dual: "Amplifier current drives the voice coil inside the magnet gap, moving the cone forward and backward."
          }
        },
        {
          type: "tip",
          title: { en: "2. Compression & Rarefaction", ml: "2. വായുവിലെ മർദ്ദ വ്യതിയാനം", dual: "2. Compression & Rarefaction" },
          body: {
            en: "Forward cone push squeezes air molecules together (High Pressure); backward pull spreads them apart (Low Pressure).",
            ml: "കോൺ മുന്നോട്ട് തള്ളുമ്പോൾ വായു തന്മാത്രകൾ അടുക്കുന്നു (Compression), പിന്നോട്ട് വലിയുമ്പോൾ അകലുന്നു (Rarefaction).",
            dual: "Push = High pressure compression; Pull = Low pressure rarefaction — plotted as a sine wave."
          }
        },
        {
          type: "tip",
          title: { en: "3. Frequency = Speed of Vibration", ml: "3. ഫ്രീക്വൻസി = കമ്പന വേഗത", dual: "3. Frequency = Speed (Hz)" },
          body: {
            en: "Slower vibrations produce deep Bass; faster vibrations produce crisp Treble. Use Slow-Mo below to inspect fast waves!",
            ml: "പതുക്കെയുള്ള കമ്പനം Bass-ഉം വേഗത്തിലുള്ള കമ്പനം Treble-ഉം നൽകുന്നു. Slow-Mo ഉപയോഗിച്ച് കാണാം.",
            dual: "Slow motion lets you see high-frequency cone motion clearly while plotting the live pressure waveform."
          }
        }
      ]
    },
    {
      id: "frequency-range",
      num: "01",
      navTitle: {
        en: "Sound & Frequency (Hz)",
        ml: "ശബ്ദവും Frequency-യും",
        dual: "Sound & Frequency (Hz)"
      },
      navSub: {
        en: "20 Hz – 20,000 Hz Hearing",
        ml: "20 Hz – 20,000 Hz പരിധി",
        dual: "20 Hz – 20,000 Hz • Bass to Treble"
      },
      kicker: {
        en: "01 / 08 • SOUND & FREQUENCY",
        ml: "01 / 08 • SOUND & FREQUENCY",
        dual: "01 / 08 • SOUND & FREQUENCY"
      },
      title: {
        en: "What is Frequency? (20 Hz – 20,000 Hz)",
        ml: "Frequency എന്നാൽ എന്ത്? (20 Hz – 20,000 Hz)",
        dual: "What is Frequency? / Frequency എന്നാൽ എന്ത്?"
      },
      subtitle: {
        en: "Frequency is the number of vibrations (cycles) per second, measured in Hertz (Hz). Humans normally hear from 20 Hz to 20,000 Hz.",
        ml: "ഒരു സെക്കൻഡിലെ പ്രകമ്പനങ്ങളുടെ എണ്ണമാണ് Frequency. ഇത് അളക്കുന്ന യൂണിറ്റ് Hz (Hertz) ആണ്. മനുഷ്യർക്ക് സാധാരണ കേൾക്കാവുന്ന പരിധി 20 Hz – 20,000 Hz ആണ്.",
        dual: "Frequency = number of vibrations per second (Hz). Normal human hearing spans 20 Hz (deep bass) to 20,000 Hz (treble)."
      },
      mlLine: "ഒരു സെക്കൻഡിലെ പ്രകമ്പനങ്ങളുടെ എണ്ണമാണ് Frequency • മനുഷ്യർക്ക് സാധാരണ കേൾക്കാവുന്ന പരിധി: 20 Hz – 20,000 Hz",
      notes: [
        {
          type: "tip",
          title: { en: "Low Frequency = Bass", ml: "Low Frequency = Bass", dual: "Low Frequency = Bass (20–250 Hz)" },
          body: {
            en: "Fewer cycles per second, longer wavelengths. You feel sub-bass in your chest (kick drums, thunder, bass guitar).",
            ml: "സെക്കൻഡിൽ കുറഞ്ഞ കമ്പനങ്ങൾ. വലിപ്പമുള്ള തരംഗങ്ങൾ. Kick drum, Sub-bass എന്നിവ ഇതിൽ വരുന്നു.",
            dual: "Long, slow waves (20–250 Hz). Kick drums, sub-bass rumble, and warmth."
          }
        },
        {
          type: "tip",
          title: { en: "Mid Frequency = Vocals & Body", ml: "Mid Frequency = ശബ്ദവും വാദ്യങ്ങളും", dual: "Mid Frequency = Vocals (250 Hz – 4 kHz)" },
          body: {
            en: "Human speech, guitars, piano, and snare presence live in the midrange where our ears are most sensitive.",
            ml: "മനുഷ്യന്റെ സംസാരവും പാട്ടും മിക്ക സംഗീത ഉപകരണങ്ങളും ഈ മധ്യ ഭാഗത്താണ്.",
            dual: "Vocals, instruments, and speech clarity live here — our ears are most sensitive around 1–4 kHz."
          }
        },
        {
          type: "tip",
          title: { en: "High Frequency = Treble", ml: "High Frequency = Treble (2–20 kHz)", dual: "High Frequency = Treble (4–20 kHz)" },
          body: {
            en: "Thousands of cycles per second. Adds sparkle, cymbals, air, and crisp detail.",
            ml: "സെക്കൻഡിൽ ആയിരക്കണക്കിന് കമ്പനങ്ങൾ. Cymbals, Hi-hats, ശബ്ദത്തിലെ തെളിച്ചം എന്നിവ നൽകുന്നു.",
            dual: "Rapid vibrations (4–20 kHz) giving cymbals, detail, and airiness."
          }
        }
      ]
    },
    {
      id: "speaker-drivers",
      num: "02",
      navTitle: {
        en: "Speaker Drivers & Roles",
        ml: "ഓരോ Driver-നും ഓരോ ജോലി",
        dual: "Speaker Drivers & Roles"
      },
      navSub: {
        en: "Sub • Woofer • Mid • Tweeter",
        ml: "Subwoofer • Woofer • Mid • Tweeter",
        dual: "Subwoofer • Woofer • Mid • Tweeter"
      },
      kicker: {
        en: "02 / 08 • SPEAKER DRIVERS",
        ml: "02 / 08 • SPEAKER DRIVERS",
        dual: "02 / 08 • SPEAKER DRIVERS"
      },
      title: {
        en: "Every Driver Has a Specific Job",
        ml: "ഓരോ Driver-നും ഓരോ ജോലി",
        dual: "Every Driver Has a Job / ഓരോ Driver-നും ഓരോ ജോലി"
      },
      subtitle: {
        en: "No single speaker driver handles 20 Hz to 20 kHz equally well. Large heavy cones move lots of air for bass; tiny light domes vibrate rapidly for treble.",
        ml: "എല്ലാ ശബ്ദങ്ങളും ഒരേ Driver മികച്ച രീതിയിൽ കൈകാര്യം ചെയ്യില്ല. Bass-ന് വലിയ കോണും Treble-ന് ചെറിയ ഭാരം കുറഞ്ഞ കോണുമാണ് അനുയോജ്യം.",
        dual: "One driver cannot handle all frequencies optimally. Drag the Test Frequency slider to watch how each driver responds!"
      },
      mlLine: "കുറിപ്പ്: Frequency പരിധികൾ ഉദാഹരണങ്ങൾ മാത്രം; Driver ഡിസൈൻ അനുസരിച്ച് മാറും.",
      notes: [
        {
          type: "tip",
          title: { en: "Subwoofer (20–100 Hz)", ml: "Subwoofer (20–100 Hz)", dual: "Subwoofer (20–100 Hz)" },
          body: {
            en: "Very deep bass. Large cone + long excursion (Xmax) to move massive volumes of air slowly.",
            ml: "വളരെ താഴ്ന്ന Bass. വലിയ അളവിൽ വായു തള്ളാൻ വലിയ കോണും കൂടുതൽ നീക്കവും ആവശ്യമാണ്.",
            dual: "വളരെ താഴ്ന്ന Bass • Large cone & long excursion for deep low-end impact."
          }
        },
        {
          type: "tip",
          title: { en: "Woofer (60 Hz–3 kHz)", ml: "Woofer (60 Hz–3 kHz)", dual: "Woofer (60 Hz–3 kHz)" },
          body: {
            en: "Punchy bass plus lower/midrange sounds. Backbone of 2-way bookshelf and tower speakers.",
            ml: "Bass + താഴ്ന്ന / മധ്യ ശബ്ദങ്ങൾ. സാധാരണ 2-way സ്പീക്കറുകളിലെ പ്രധാന ഭാഗം.",
            dual: "Bass + താഴ്ന്ന / മധ്യ ശബ്ദങ്ങൾ • Handles punchy bass and lower vocals."
          }
        },
        {
          type: "tip",
          title: { en: "Midrange (300 Hz–5 kHz)", ml: "Midrange (300 Hz–5 kHz)", dual: "Midrange (300 Hz–5 kHz)" },
          body: {
            en: "Dedicated to voice and instruments in 3-way systems, reducing distortion on bass-heavy tracks.",
            ml: "Voice, Instruments എന്നിവ വ്യക്തതയോടെ നൽകാൻ 3-way സ്പീക്കറുകളിൽ ഉപയോഗിക്കുന്നു.",
            dual: "Voice, Instruments • Dedicated clarity in 3-way speaker systems."
          }
        },
        {
          type: "tip",
          title: { en: "Tweeter (2–20 kHz)", ml: "Tweeter (2–20 kHz)", dual: "Tweeter (2–20 kHz)" },
          body: {
            en: "High frequency / Treble. Ultra-light dome responds instantly up to 20 kHz+.",
            ml: "High frequency / Treble. വളരെ ഭാരം കുറഞ്ഞ ചെറിയ ഡോം വേഗത്തിൽ കമ്പനം ചെയ്യുന്നു.",
            dual: "High frequency / Treble • Ultra-light dome for crisp highs up to 20 kHz."
          }
        }
      ]
    },
    {
      id: "crossover",
      num: "03",
      navTitle: {
        en: "Crossover Network",
        ml: "Crossover എന്താണ്?",
        dual: "Crossover Network"
      },
      navSub: {
        en: "2-Way & 3-Way Filter Split",
        ml: "Low-Pass • Band-Pass • High-Pass",
        dual: "Low-Pass • Band-Pass • High-Pass"
      },
      kicker: {
        en: "03 / 08 • CROSSOVER NETWORKS",
        ml: "03 / 08 • CROSSOVER NETWORKS",
        dual: "03 / 08 • CROSSOVER"
      },
      title: {
        en: "What is a Crossover? Splitting Audio by Frequency",
        ml: "Crossover എന്താണ്? ശബ്ദത്തെ Driver-ലേക്ക് വിഭജിക്കുന്ന Filter",
        dual: "What is a Crossover? / ശബ്ദത്തെ Driver-ലേക്ക് വിഭജിക്കുന്ന Filter"
      },
      subtitle: {
        en: "A crossover divides the full audio signal into Low-Pass, Band-Pass, and High-Pass bands so each driver receives only the frequencies it plays best.",
        ml: "ശബ്ദത്തെ അനുയോജ്യമായ Driver-ലേക്ക് വിഭജിക്കുന്ന Filter സംവിധാനമാണ് Crossover. 2-Way (Woofer + Tweeter), 3-Way (Woofer + Mid + Tweeter) എന്നിങ്ങനെ തരംതിരിക്കാം.",
        dual: "Switch between 2-Way and 3-Way, adjust crossover frequencies and filter slopes (6–24 dB/oct), and audition each band!"
      },
      mlLine: "Low-Pass → Woofer • Band-Pass → Midrange • High-Pass → Tweeter",
      notes: [
        {
          type: "tip",
          title: { en: "Low-Pass Filter (LPF)", ml: "Low-Pass Filter (കുറഞ്ഞ Frequency)", dual: "Low-Pass Filter → Woofer" },
          body: {
            en: "Uses an inductor coil (L) in series to let low frequencies pass to the Woofer while blocking high frequencies.",
            ml: "കുറഞ്ഞ Frequency കടത്തിവിട്ട് ഉയർന്ന Frequency-യെ തടഞ്ഞ് Woofer-ലേക്ക് നൽകുന്നു.",
            dual: "Passes low bass to Woofer and attenuates highs above the crossover point."
          }
        },
        {
          type: "tip",
          title: { en: "Band-Pass Filter (BPF)", ml: "Band-Pass Filter (മധ്യ Frequency)", dual: "Band-Pass Filter → Midrange" },
          body: {
            en: "Used in 3-Way speakers: blocks both sub-bass and ultra-highs, sending only mids (voice & instruments) to the Midrange.",
            ml: "3-Way സ്പീക്കറുകളിൽ മധ്യ Frequency മാത്രം Midrange Driver-ലേക്ക് അയക്കുന്നു.",
            dual: "Used in 3-Way systems to send only midrange frequencies to the Mid driver."
          }
        },
        {
          type: "tip",
          title: { en: "High-Pass Filter (HPF)", ml: "High-Pass Filter (ഉയർന്ന Frequency)", dual: "High-Pass Filter → Tweeter" },
          body: {
            en: "Uses a capacitor (C) in series to pass high treble to the Tweeter while protecting it from damaging low bass.",
            ml: "ഉയർന്ന Frequency മാത്രം Tweeter-ലേക്ക് കടത്തിവിട്ട് അപകടകരമായ Bass-ൽ നിന്ന് സംരക്ഷിക്കുന്നു.",
            dual: "Blocks low bass from reaching the Tweeter and passes crisp high frequencies."
          }
        }
      ]
    },
    {
      id: "home-theatre",
      num: "04",
      navTitle: {
        en: "Home Theatre (2.1 / 5.1)",
        ml: "Home Theatre Bass Management",
        dual: "Home Theatre (2.1 / 5.1)"
      },
      navSub: {
        en: "Decoder Bass Management",
        ml: "Subwoofer + Main Speakers Split",
        dual: "Decoder • Subwoofer vs Mains"
      },
      kicker: {
        en: "04 / 08 • HOME THEATRE BASS MANAGEMENT",
        ml: "04 / 08 • HOME THEATRE",
        dual: "04 / 08 • HOME THEATRE (2.1 / 5.1)"
      },
      title: {
        en: "What Does a 2.1 / 5.1 Decoder Do?",
        ml: "2.1 / 5.1 Decoder എന്ത് ചെയ്യുന്നു? (Bass Management)",
        dual: "2.1 / 5.1 Bass Management / Decoder എന്ത് ചെയ്യുന്നു?"
      },
      subtitle: {
        en: "Digital Bass Management inside the AV Receiver / Decoder routes deep bass below the crossover (e.g. 100 Hz or 80 Hz) to the Subwoofer and everything above to Main Speakers.",
        ml: "Bass Management വഴി താഴ്ന്ന Bass Subwoofer-ലേക്ക് അയക്കാം. ഉദാഹരണത്തിന് 100 Hz-ന് താഴെ Subwoofer-ലേക്കും മുകളിലുള്ളത് Main Speakers-ലേക്കും പോകുന്നു.",
        dual: "Adjust the Decoder Crossover (60–150 Hz) and Small/Large speaker mode to watch how bass routes to the Subwoofer."
      },
      mlLine: "യഥാർത്ഥ വിഭജനം Decoder ക്രമീകരണത്തെയും Speaker Setting-നെയും (Small / Large) ആശ്രയിക്കും.",
      notes: [
        {
          type: "tip",
          title: { en: "Example: 100 Hz Crossover", ml: "ഉദാഹരണം: 100 Hz", dual: "Example: 80 Hz / 100 Hz Split" },
          body: {
            en: "With Mains set to SMALL at 100 Hz: < 100 Hz goes to Subwoofer, > 100 Hz goes to Main L/R/Center speakers.",
            ml: "100 Hz-ന് താഴെ Subwoofer-ലേക്ക്; മുകളിലുള്ളത് Main Speakers-ലേക്ക്.",
            dual: "Below 100 Hz → Subwoofer • Above 100 Hz → Main Speakers (reduces strain on small satellites)."
          }
        },
        {
          type: "tip",
          title: { en: "SMALL vs LARGE Setting", ml: "SMALL vs LARGE സ്പീക്കർ സെറ്റിംഗ്", dual: "Speaker Setting: SMALL vs LARGE" },
          body: {
            en: "Setting Mains to LARGE sends full-range bass to them too (only LFE .1 goes to Sub). SMALL activates Bass Management!",
            ml: "LARGE സെറ്റിംഗിൽ Main Speakers-ലേക്കും Bass പോകും. SMALL ആക്കിയാൽ Bass Subwoofer-ലേക്ക് മാറ്റപ്പെടും.",
            dual: "SMALL enables the high-pass filter on main speakers; LARGE sends full-range bass to mains."
          }
        }
      ]
    },
    {
      id: "simple-design",
      num: "05",
      navTitle: {
        en: "Simple 2-Way Design",
        ml: "ലളിതമായ 2-Way Speaker ഡിസൈൻ",
        dual: "Simple 2-Way Speaker Design"
      },
      navSub: {
        en: "Natural Roll-Off + Tweeter Cap",
        ml: "No Low-Pass on Woofer",
        dual: "Full-Range Woofer + Cap Tweeter"
      },
      kicker: {
        en: "05 / 08 • SIMPLE SPEAKER DESIGN",
        ml: "05 / 08 • SIMPLE SPEAKER DESIGN",
        dual: "05 / 08 • SIMPLE SPEAKER DESIGN"
      },
      title: {
        en: "What Happens in Budget / Satellite 2-Way Speakers?",
        ml: "ചില 2-Way Speaker-കളിൽ എന്താണ് സംഭവിക്കുന്നത്?",
        dual: "Simple 2-Way Design / ചില 2-Way Speaker-കളിൽ എന്താണ് സംഭവിക്കുന്നത്?"
      },
      subtitle: {
        en: "Many compact 2-way speakers wire the Woofer directly to the Amp (no Low-Pass inductor) relying on its natural roll-off, while protecting the Tweeter with just one series Capacitor.",
        ml: "ചില Satellite Speaker-കളിൽ Woofer-ന് പ്രത്യേക Low-pass ഇല്ല. Woofer-ന് ഉയർന്ന Frequency ലഭിച്ചാലും അതിന്റെ output സ്വാഭാവികമായി കുറയാം.",
        dual: "See how a Woofer's natural acoustic roll-off blends with a single-capacitor Tweeter — and when it works vs causes peaks!"
      },
      mlLine: "ഇത് തെറ്റായ ഡിസൈനാണോ? അല്ല. Woofer പ്രതികരണം Tweeter-നൊപ്പം ചേരുന്നുവെങ്കിൽ ഈ ലളിതമായ ഡിസൈൻ പ്രവർത്തിക്കാം.",
      notes: [
        {
          type: "tip",
          title: { en: "Is This a Wrong Design?", ml: "ഇത് തെറ്റായ ഡിസൈനാണോ?", dual: "Is This a Bad Design? No!" },
          body: {
            en: "Not necessarily! If the Woofer naturally rolls off cleanly around 3–4 kHz and blends smoothly with the Tweeter capacitor, this simple design works well.",
            ml: "അല്ല. Woofer പ്രതികരണം Tweeter-നൊപ്പം ചേരുന്നുവെങ്കിൽ ഈ ലളിതമായ ഡിസൈൻ നന്നായി പ്രവർത്തിക്കാം.",
            dual: "If the Woofer's natural roll-off matches the Tweeter's high-pass point, the summed response stays smooth."
          }
        },
        {
          type: "warn",
          title: { en: "When Does It Go Wrong?", ml: "എപ്പോഴാണ് പ്രശ്നം വരുന്നത്?", dual: "When Can It Cause Issues?" },
          body: {
            en: "If the Woofer has a loud breakup peak around 3–6 kHz and overlaps with the Tweeter, the combined sound gets harsh or bright!",
            ml: "Woofer ഉയർന്ന ശബ്ദത്തിൽ Peak ഉണ്ടാക്കുകയും Tweeter-ഉമായി കൂടിച്ചേരുകയും ചെയ്താൽ ശബ്ദം കടുപ്പമുള്ളതാകും.",
            dual: "If Woofer breakup overlaps the Tweeter band, it causes harshness — try adjusting the Woofer Roll-Off slider to see!"
          }
        }
      ]
    },
    {
      id: "tweeter-capacitor",
      num: "06",
      navTitle: {
        en: "Tweeter Capacitor Lab",
        ml: "Tweeter-ന് എത്ര Capacitor വേണം?",
        dual: "Tweeter Capacitor Lab (HPF)"
      },
      navSub: {
        en: "High-Pass Filter Simulator",
        ml: "C = 1 ÷ (2 × π × R × f)",
        dual: "High-Pass Filter & Calculator"
      },
      kicker: {
        en: "06 / 08 • TWEETER CAPACITOR & HIGH-PASS FILTER",
        ml: "06 / 08 • TWEETER CAPACITOR",
        dual: "06 / 08 • TWEETER CAPACITOR LAB"
      },
      title: {
        en: "Series Capacitor High-Pass Filter Simulator",
        ml: "Tweeter-ന് എത്ര Capacitor വേണം? (High-Pass Filter)",
        dual: "Tweeter High-Pass Filter / Tweeter-ന് എത്ര Capacitor വേണം?"
      },
      subtitle: {
        en: "Connect a series Capacitor to block dangerous low bass from your Tweeter. Toggle the Capacitor ON/OFF and change Impedance (4Ω / 8Ω) or Cut-off Frequency to see the exact filter curve!",
        ml: "Series Capacitor ഒരു ലളിതമായ High-pass Filter ഉണ്ടാക്കുന്നു. C = 1 ÷ (2 × π × R × f). Capacitor ഇടുമ്പോഴും ഒഴിവാക്കുമ്പോഴും Tweeter-ൽ എന്ത് മാറ്റം വരുന്നു എന്ന് കാണാം.",
        dual: "Toggle Capacitor Connected vs Bypassed! Send low bass vs high treble to see how the High-Pass Filter protects the Tweeter."
      },
      mlLine: "Non-polarized / Film Capacitor ഉപയോഗിക്കുക; Polarized ഒഴിവാക്കുക. Acoustic cut-off വ്യത്യസ്തമാകാം.",
      notes: [
        {
          type: "warn",
          title: { en: "Use Non-Polarized / Film Caps", ml: "Non-polarized / Film Capacitor ഉപയോഗിക്കുക", dual: "Non-Polarized / Film Capacitor Only!" },
          body: {
            en: "Audio signals are AC (positive & negative swings). Never use standard polarized electrolytic capacitors — use Bipolar/NP or Polypropylene Film caps.",
            ml: "ഓഡിയോ സിഗ്നൽ AC ആയതിനാൽ Non-polarized അല്ലെങ്കിൽ Film Capacitor മാത്രം ഉപയോഗിക്കുക; Polarized ഒഴിവാക്കുക.",
            dual: "Never use Polarized capacitors on speakers; always use Non-Polarized (NP) or Film Capacitors."
          }
        },
        {
          type: "tip",
          title: { en: "6 dB/Octave Slope", ml: "6 dB/Octave ഫിൽറ്റർ ചരിവ്", dual: "1st-Order 6 dB/Octave Slope" },
          body: {
            en: "A single series capacitor reduces output by 3 dB at the cut-off frequency (fc) and drops 6 dB for every octave below fc.",
            ml: "ഒരു Capacitor ഉപയോഗിക്കുമ്പോൾ Cut-off Frequency-യിൽ -3 dB കുറയുകയും അതിന് താഴേക്ക് 6 dB/octave നിരക്കിൽ കുറയുകയും ചെയ്യുന്നു.",
            dual: "At cut-off frequency fc, signal is -3 dB; one octave lower (fc/2), it drops by ~6 dB."
          }
        },
        {
          type: "tip",
          title: { en: "Real Acoustic Cut-off Varies", ml: "Acoustic Cut-off വ്യത്യസ്തമാകാം", dual: "Acoustic Cut-off May Differ" },
          body: {
            en: "A tweeter's impedance rises near its resonance (Fs) and with frequency, shifting the real acoustic cut-off from the textbook formula.",
            ml: "സ്പീക്കറിന്റെ Impedance Frequency അനുസരിച്ച് മാറുന്നതിനാൽ യഥാർത്ഥ Acoustic cut-off കണക്കിൽ നിന്ന് അല്പം വ്യത്യാസപ്പെടാം.",
            dual: "Formula gives electrical -3 dB point assuming flat R; real tweeter impedance changes the acoustic slope."
          }
        }
      ]
    },
    {
      id: "woofer-hf",
      num: "07",
      navTitle: {
        en: "Woofer & High Frequency",
        ml: "Woofer-ലേക്ക് High Frequency എത്തിയാൽ?",
        dual: "Woofer & High Frequency"
      },
      navSub: {
        en: "Breakup • Dispersion • Peaks",
        ml: "Cone Breakup • Beaming",
        dual: "Cone Breakup • Dispersion • LPF"
      },
      kicker: {
        en: "07 / 08 • WOOFER & HIGH FREQUENCY",
        ml: "07 / 08 • WOOFER & HIGH FREQUENCY",
        dual: "07 / 08 • WOOFER & HIGH FREQUENCY"
      },
      title: {
        en: "What Happens When High Frequencies Reach a Woofer?",
        ml: "Woofer-ലേക്ക് High Frequency എത്തിയാൽ എന്ത് സംഭവിക്കും?",
        dual: "Woofer + High Frequency / Woofer-ലേക്ക് High Frequency എത്തിയാൽ?"
      },
      subtitle: {
        en: "Just because a signal reaches a Woofer does not mean it reproduces it cleanly. Watch Pistonic Motion turn into Cone Breakup, Narrow Beaming, Output Drop, and Peaks/Dips — and see how a Low-Pass Filter fixes it!",
        ml: "Signal എത്തുന്നു എന്നതുകൊണ്ട് Woofer അത് നന്നായി പുനരുത്പാദിപ്പിക്കും എന്നില്ല. Output കുറയാം, Dispersion കുറയാം, Cone Breakup, Peaks/Dips എന്നിവ ഉണ്ടാകാം.",
        dual: "Sweep the frequency from 60 Hz to 8 kHz to see Pistonic Motion vs Cone Breakup & Beaming, then toggle the Low-Pass Inductor ON!"
      },
      mlLine: "ശ്രദ്ധിക്കുക: High Frequency മാത്രം സാധാരണയായി Woofer-നെ നശിപ്പിക്കില്ല; പക്ഷേ Distortion, Sound Balance പ്രശ്നങ്ങൾ ഉണ്ടാകാം.",
      notes: [
        {
          type: "tip",
          title: { en: "↓ Output Drops (Roll-off)", ml: "↓ Output കുറയാം", dual: "↓ Output Drops at High Freq" },
          body: {
            en: "Cone mass and voice coil inductance resist fast movement, causing high-frequency volume to fall off.",
            ml: "ഉയർന്ന Frequency-യിൽ കോണിന്റെ ഭാരവും ഇൻഡക്റ്റൻസും കാരണം ശബ്ദം കുറഞ്ഞേക്കാം.",
            dual: "Heavy cone & coil inductance reduce output above a few kHz."
          }
        },
        {
          type: "tip",
          title: { en: "↗ Dispersion Narrows (Beaming)", ml: "↗ Dispersion കുറയാം", dual: "↗ Dispersion Narrows (Beaming)" },
          body: {
            en: "When sound wavelength becomes smaller than the cone diameter, audio shoots forward like a narrow flashlight beam.",
            ml: "ശബ്ദം മുറിയിൽ എല്ലായിടത്തും പരക്കുന്നതിന് പകരം കൂടുതൽ ദിശാബദ്ധമാകാം (Directional beaming).",
            dual: "When wavelength < cone size, sound focuses into a narrow on-axis beam."
          }
        },
        {
          type: "warn",
          title: { en: "≈ Cone Breakup & ∿ Peaks/Dips", ml: "≈ Cone Breakup & ∿ Peaks/Dips", dual: "≈ Cone Breakup & ∿ Peaks/Dips" },
          body: {
            en: "Instead of moving as one rigid piston, parts of the cone flex out of phase, causing harsh peaks and dips.",
            ml: "Cone ഒരേപോലെ ചലിക്കാതെ പല ഭാഗങ്ങളായി വിറയ്ക്കാം (Breakup); ചില Frequency-കൾ കൂടുകയോ കുറയുകയോ ചെയ്യാം.",
            dual: "Cone stops acting as a rigid piston and flexes in modes, creating ringing peaks & dips."
          }
        },
        {
          type: "tip",
          title: { en: "Safety Note", ml: "ശ്രദ്ധിക്കുക (Woofer Safety)", dual: "Important Note" },
          body: {
            en: "High frequencies usually do NOT burn/destroy a Woofer (unlike Bass hitting a Tweeter), but they degrade Sound Balance & clarity.",
            ml: "High Frequency മാത്രം സാധാരണയായി Woofer-നെ നശിപ്പിക്കില്ല; പക്ഷേ Distortion, Sound Balance പ്രശ്നങ്ങൾ ഉണ്ടാകാം.",
            dual: "HF won't normally damage a Woofer, but causes harshness and poor tonal balance without a Low-Pass filter."
          }
        }
      ]
    },
    {
      id: "practical-selection",
      num: "08",
      navTitle: {
        en: "Practical Crossover Selection",
        ml: "Ready-made Crossover വാങ്ങിയാൽ മതിയോ?",
        dual: "Practical Crossover Selection"
      },
      navSub: {
        en: "Impedance • L-Pad • Phase",
        ml: "Ω • dB Sensitivity • ∠ Phase",
        dual: "Impedance • Sensitivity • Phase"
      },
      kicker: {
        en: "08 / 08 • PRACTICAL SELECTION",
        ml: "08 / 08 • PRACTICAL SELECTION",
        dual: "08 / 08 • PRACTICAL SELECTION"
      },
      title: {
        en: "Is a Ready-Made Crossover Enough?",
        ml: "Ready-made Crossover വാങ്ങിയാൽ മതിയോ? Driver-ന് യോജിച്ചതാണ് നല്ലത്",
        dual: "Practical Selection / Ready-made Crossover വാങ്ങിയാൽ മതിയോ?"
      },
      subtitle: {
        en: "Not the most expensive crossover — the one matched to your actual drivers wins. Explore real Impedance curves, Sensitivity L-Pad level matching, and Phase/Polarity summation.",
        ml: "വിലകൂടിയതല്ല — Driver-ന് യോജിച്ചതാണ് നല്ലത്. Impedance, Frequency Response, Sensitivity (L-Pad), Phase & Slope എന്നിവ ചേർന്നാണ് ശരിയായ ശബ്ദം ഉണ്ടാകുന്നത്.",
        dual: "Interactive Workbench: Test real Impedance + Zobel, Tweeter L-Pad attenuation, and Phase / Polarity alignment!"
      },
      mlLine: "DATASHEET + MEASUREMENT + LISTENING TEST • T/S Parameters (Fs, Qts, Vas) Box Design-ന് സഹായിക്കുന്നു; Crossover-ിന് ഇവ മാത്രം മതിയല്ല.",
      notes: [
        {
          type: "tip",
          title: { en: "Ω Real Impedance Curve", ml: "Ω Impedance (4Ω / 8Ω മാത്രം നോക്കരുത്)", dual: "Ω Impedance Varies with Frequency" },
          body: {
            en: "Drivers aren't flat 4Ω or 8Ω resistors — impedance spikes at Fs and rises at high frequencies due to voice coil inductance.",
            ml: "4Ω / 8Ω മാത്രം നോക്കരുത്; Frequency അനുസരിച്ചുള്ള Impedance മാറ്റവും പ്രധാനമാണ്.",
            dual: "Impedance rises at Fs and high frequencies; a Zobel network flattens HF impedance for consistent crossovers."
          }
        },
        {
          type: "tip",
          title: { en: "dB Sensitivity & L-Pad", ml: "dB Sensitivity & L-Pad", dual: "dB Sensitivity (L-Pad Matching)" },
          body: {
            en: "Tweeters are often 3–6 dB louder than Woofers. An L-Pad resistor pair lowers Tweeter level without changing load impedance.",
            ml: "Tweeter loud ആണെങ്കിൽ L-Pad / Resistor ഉപയോഗിച്ച് Level കുറച്ച് Woofer-മായി ചേർക്കാം.",
            dual: "If Tweeter is louder than Woofer, attenuate it with an L-Pad resistor network."
          }
        },
        {
          type: "tip",
          title: { en: "∠ Phase, Slope & T/S Note", ml: "∠ Phase, Slope & T/S കുറിപ്പ്", dual: "∠ Phase & Slope + T/S Parameters" },
          body: {
            en: "Crossover frequency, slope, and polarity/phase determine how waves sum. T/S Parameters (Fs, Qts, Vas) design the box — not the crossover alone!",
            ml: "Crossover Frequency, Filter Slope, Phase എന്നിവ ചേർന്നാണ് ശബ്ദം ചേരുന്നത്. T/S Parameters Box Design-ന് സഹായിക്കും; Crossover-ിന് ഇവ മാത്രം മതിയല്ല.",
            dual: "Inverted phase creates a deep cancellation dip at fc! Remember: Datasheet + Measurement + Listening Test."
          }
        }
      ]
    }
  ]
};
