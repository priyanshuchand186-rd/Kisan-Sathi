const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

let currentLanguage = "hi-IN";
let recognition = null;

const translations = {
  "hi-IN": {
    welcome: "Namaste! Aap mujhse fasal, mausam, keet ya mandi ke baare mein pooch sakte hain.",
    ready: "Sunne ke liye taiyaar",
    listening: "Sun raha hoon... ab boliye",
    notSupported: "Is browser mein voice input supported nahi hai. Neeche type karein.",
    heard: "Aapne kaha",
    generic: "Main aapki madad kar sakta hoon. Behtar salah ke liye apni fasal, gaon aur samasya ki details batayein. Yeh prototype demo guidance deta hai, expert diagnosis nahi.",
    crop: "Fasal ke peele patte kai wajah se ho sakte hain, jaise paani ki kami, nutrient deficiency ya rog. Kripya patte ki saaf photo lein, mitti ki nami check karein aur local krishi visheshagya se pushti karein. Bina pehchan ke pesticide spray na karein.",
    weather: "Mausam aur baarish ki local forecast spray aur irrigation se pehle check karein. Tez hawa ya baarish ke samay spray na karein. Yeh demo live weather data se connected nahi hai.",
    market: "Is prototype mein mandi rates sample data hain, live bhav nahi. Bechne se pehle apni najdeeki mandi ya official market source se aaj ka rate confirm karein.",
    season: "Kharif monsoon season, Rabi winter season aur Zaid summer season hota hai. Sahi crop aapke district, paani, soil test aur sowing window par depend karti hai.",
    pesticide: "Pesticide ka chunav crop aur confirmed pest ke hisaab se hona chahiye. Sirf approved product ka label follow karein, protective gear pehnein aur local agriculture officer se salah lein. Andaze se dose ya chemical mix na karein."
  },
  "en-IN": {
    welcome: "Hello! Ask me about crops, weather, pests or mandi markets.",
    ready: "Ready to listen",
    listening: "Listening... speak now",
    notSupported: "Voice input is not supported in this browser. Please type below.",
    heard: "You said",
    generic: "I can help you get started. Share your crop, location and problem for more useful guidance. This prototype provides demo guidance, not an expert diagnosis.",
    crop: "Yellow leaves can have several causes, including water stress, nutrient deficiency or disease. Take a clear photo, check soil moisture and confirm with a local agriculture expert. Do not spray pesticide before identifying the problem.",
    weather: "Check a trusted local forecast before spraying or irrigation. Avoid spraying during rain or strong wind. This demo is not connected to live weather data.",
    market: "Mandi rates in this prototype are sample data, not live prices. Confirm today's rate with your local mandi or an official market source before selling.",
    season: "Kharif is the monsoon season, Rabi is the winter season and Zaid is the summer season. Crop choice depends on district, water, soil test and sowing window.",
    pesticide: "Choose pesticide only for an identified pest and the specific crop. Use an approved product according to its label, wear protective equipment and consult a local agriculture officer. Never guess the dose or mix chemicals."
  }
};

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender === "user" ? "user-message" : "assistant-message"}`;
  const heading = document.createElement("strong");
  heading.textContent = sender === "user" ? "You" : "🌱 Kisan Saathi";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  message.append(heading, paragraph);
  $("#chatWindow").appendChild(message);
  $("#chatWindow").scrollTop = $("#chatWindow").scrollHeight;
}

// These responses work offline and do not connect to a generative AI service.
let farmerLocation = "";
function getReply(text) {
  const value = text.toLowerCase().normalize("NFC");
  const hindi = currentLanguage === "hi-IN";
  const has = pattern => pattern.test(value);
  // Remember a user-provided place; do not infer one from an unrelated question.
  const placeMatch = value.match(/(?:मैं|मै|हम|i am|i live|i'm)\s+(.+?)\s+(?:से|का रहने वाला|की रहने वाली|का रहने वाला हूँ|की रहने वाली हूँ|mein rehta|me rehta|se hu|se hoon|from)(?:\s|[।,.!?]|$)/i)
    || value.match(/(?:i am from|i live in|i'm from|मेरा जिला|मेरा शहर|मेरा गांव|मेरा गाँव|my district|my city|my village)\s*[:\-]?\s*([^।,!?]+)/i);
  if (placeMatch) farmerLocation = placeMatch[1].trim().replace(/^(?:from|in)\s+/i, "");
  else if (has(/सागर|sagar/)) farmerLocation = "सागर, मध्य प्रदेश";
  const location = farmerLocation || (hindi ? "आपकी मंडी" : "your local market");

  if (has(/मंडी|मंडि|भाव|रेट|कीमत|दाम|बेच|mandi|market|price|rate|bhav|daam|sell|bech/)) {
    return hindi ? `🌾 ${location} के लिए अभी सत्यापित ताज़ा मंडी भाव उपलब्ध नहीं है। इस वेबसाइट में दिखने वाले भाव केवल डेमो हैं। कृपया AGMARKNET या अपनी स्थानीय मंडी से फसल, किस्म और तारीख के अनुसार भाव जांचें। आप कौन-सी फसल और किस मंडी का भाव जानना चाहते हैं?` : `🌾 Verified current prices for ${location} are unavailable. Prices shown in this website are demo samples. Check AGMARKNET or your local market for the crop, variety and date. Which crop and market do you want?`;
  }
  if (has(/कीड़|कीट|इल्ली|सुंडी|माहू|दीमक|कीडे|kida|keede|keeda|keet|insect|pest|caterpillar|aphid|termite/)) {
    return hindi ? "🌱 किसान भाई, कौन-सी फसल है? पत्तियों पर छेद, पीलापन या कौन-सा कीड़ा दिख रहा है? समस्या पूरे खेत में है या कुछ पौधों पर? यदि संभव हो तो प्रभावित पत्तियों की फोटो स्थानीय कृषि विशेषज्ञ को दिखाएं। पहचान के बिना दवा का छिड़काव न करें।" : "🌱 Which crop is affected? Are there holes, yellowing or visible insects, and is the problem across the field or on a few plants? If possible, show clear leaf photos to a local agriculture expert. Do not spray before identifying the pest.";
  }
  if (has(/दवा|कीटनाशक|छिड़काव|स्प्रे|pesticide|insecticide|spray|dawai|dava|chemical/)) {
    return hindi ? "कौन-सी फसल है और समस्या के लक्षण क्या हैं? कीट या रोग की पहचान के बाद ही स्थानीय कृषि विशेषज्ञ से अनुमोदित दवा पूछें। उत्पाद का लेबल और सुरक्षा निर्देश मानें; अंदाज से मात्रा या दवाएं न मिलाएं।" : "Which crop and symptoms are you seeing? Identify the pest or disease first and ask a local agriculture expert about approved products. Follow the label and safety instructions; do not guess doses or mix chemicals.";
  }
  if (has(/पीला|पीले|पीलापन|धब्ब|झुलस|रोग|बीमारी|पत्त|पत्ता|yellow|spot|disease|leaf|leaves|patte|peela|rog|bimari/)) {
    return hindi ? "🌿 कौन-सी फसल है और पत्तियों पर पीलापन, धब्बे या झुलसना कब से दिख रहा है? मिट्टी की नमी जांचें और प्रभावित पौधे की फोटो स्थानीय कृषि विशेषज्ञ को दिखाएं। एक जैसे लक्षणों के कई कारण हो सकते हैं; पहचान से पहले दवा न डालें।" : "🌿 Which crop is affected, and when did the yellowing, spots or wilting start? Check soil moisture and show a photo to a local agriculture expert. Similar symptoms can have different causes; avoid treatment before identification.";
  }
  if (has(/मौसम|बारिश|वर्षा|तापमान|weather|rain|forecast|mausam|barish|baarish/)) {
    return hindi ? `🌦️ ${farmerLocation || "आपके क्षेत्र"} का लाइव मौसम इस डेमो में उपलब्ध नहीं है। सिंचाई या छिड़काव से पहले IMD की स्थानीय मौसम पूर्वानुमान जानकारी देखें। तेज हवा या बारिश में छिड़काव से बचें।` : "🌦️ Live weather is unavailable in this demo. Check the local IMD forecast before irrigation or spraying, and avoid spraying during rain or strong winds.";
  }
  if (has(/सिंचाई|पानी|पानी देना|irrigation|watering|paani|sinchai|water/)) {
    return hindi ? "💧 कौन-सी फसल है, अभी उसकी अवस्था क्या है और मिट्टी सूखी है या नम? सिंचाई का समय फसल, मिट्टी और मौसम पर निर्भर करता है। मिट्टी की नमी जांचें और जलभराव से बचें।" : "💧 Which crop and growth stage, and is the soil dry or moist? Irrigation depends on the crop, soil and weather. Check soil moisture and avoid waterlogging.";
  }
  if (has(/खाद|उर्वरक|यूरिया|डीएपी|fertili[sz]er|urea|compost|manure|khaad|khad|dap/)) {
    return hindi ? "🌱 कौन-सी फसल है, बुवाई को कितने दिन हुए हैं और क्या मिट्टी जांच रिपोर्ट उपलब्ध है? खाद की मात्रा मिट्टी, फसल और अवस्था के अनुसार तय करें। स्थानीय कृषि अधिकारी से रिपोर्ट के आधार पर सलाह लें; अंदाज से यूरिया न डालें।" : "🌱 Which crop and growth stage, and do you have a soil-test report? Fertilizer needs depend on soil and crop. Consult a local agriculture officer using the report; avoid guessing a urea dose.";
  }
  if (has(/मिट्टी|भूमि|soil|mitti|zameen/)) {
    return hindi ? "मिट्टी की जांच से pH और पोषक तत्वों की जानकारी मिलती है। अपने खेत के अलग-अलग स्थानों से नमूने लेकर स्थानीय कृषि विभाग या मिट्टी जांच प्रयोगशाला के निर्देशों के अनुसार जांच कराएं। आपकी मिट्टी कैसी है और कौन-सी फसल लगानी है?" : "A soil test shows pH and nutrient status. Ask your local soil-testing laboratory how to collect representative samples. What is your soil like, and which crop do you plan to grow?";
  }
  if (has(/बीज|बुवाई|बोआई|बोना|sowing|sow|seed|beej|buwai|bonai/)) {
    return hindi ? "🌾 कौन-सी फसल बोनी है, आपका जिला क्या है और सिंचाई की सुविधा है? स्थानीय कृषि विभाग से उस क्षेत्र के लिए उपयुक्त किस्म और बुवाई का समय पूछें तथा प्रमाणित बीज लें।" : "🌾 Which crop, district and irrigation facilities do you have? Ask your local agriculture department about locally suitable varieties and sowing dates, and choose certified seed.";
  }
  if (placeMatch || has(/सागर|sagar|मध्य प्रदेश|madhya pradesh/)) {
    return hindi ? `🙏 नमस्कार! आपने ${farmerLocation || "मध्य प्रदेश"} बताया है। आप कौन-सी फसल उगाते हैं—गेहूं, चना, मसूर, सोयाबीन या कोई अन्य? मैं फसल की समस्या समझने और जानकारी ढूंढने में मदद कर सकता हूँ।` : `🙏 Welcome! You mentioned ${farmerLocation || "Madhya Pradesh"}. Which crop do you grow—wheat, gram, lentil, soybean or another?`;
  }
  if (has(/रबी|खरीफ|जायद|मौसम में फसल|season|kharif|rabi|zaid/)) return hindi ? "खरीफ की फसलें आमतौर पर वर्षा ऋतु में, रबी की सर्दियों में और जायद की गर्मियों में उगाई जाती हैं। सही फसल और बुवाई की तारीख जिले, पानी और मिट्टी पर निर्भर करती है। आपका जिला और सिंचाई सुविधा क्या है?" : translations[currentLanguage].season;
  if (has(/गेहूं|गेहूँ|धान|चावल|चना|सोयाबीन|फसल|wheat|rice|paddy|gram|soybean|crop|fasal|gehun/)) return hindi ? "आपकी फसल के बारे में मदद करूँगा। कृपया फसल का नाम, जिला और सवाल बताएं—जैसे बुवाई, सिंचाई, खाद, कीट, बीमारी या मंडी भाव।" : "I can help with your crop. Please tell me the crop, district and question, such as sowing, irrigation, fertilizer, pests, disease or market prices.";
  return hindi ? "मैं खेती से जुड़ी जानकारी में मदद कर सकता हूँ। कृपया अपनी फसल, जिला और सवाल थोड़ा विस्तार से बताएं—जैसे बुवाई, मिट्टी, सिंचाई, खाद, कीट, मौसम या मंडी भाव।" : translations[currentLanguage].generic;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = currentLanguage;
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

function handleQuestion(text) {
  const clean = text.trim();
  if (!clean) return;
  addMessage(clean, "user");
  const reply = getReply(clean);
  window.setTimeout(() => {
    addMessage(reply, "assistant");
    speak(reply);
  }, 350);
}

function showSection(sectionId) {
  $$(".page-section").forEach(section => section.classList.toggle("hidden", section.id !== sectionId));
  $$(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.section === sectionId));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$(".nav-link").forEach(button => {
  button.addEventListener("click", () => showSection(button.dataset.section));
});
$$("[data-go]").forEach(button => {
  button.addEventListener("click", () => showSection(button.dataset.go));
});

$("#chatForm").addEventListener("submit", event => {
  event.preventDefault();
  handleQuestion($("#chatInput").value);
  $("#chatInput").value = "";
});

$$(".suggestion").forEach(button => {
  button.addEventListener("click", () => handleQuestion(button.dataset.question));
});

$("#languageSelect").addEventListener("change", event => {
  currentLanguage = event.target.value;
  $("#welcomeMessage").textContent = translations[currentLanguage].welcome;
  $("#assistantStatus").textContent = translations[currentLanguage].ready;
});

function setupVoice() {
  const micButton = $("#micButton");
  const status = $("#assistantStatus");

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  let isListening = false;

  function resetMic() {
    isListening = false;
    micButton.classList.remove("listening");
    micButton.setAttribute("aria-pressed", "false");
  }

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      micButton.classList.add("listening");
      micButton.setAttribute("aria-pressed", "true");
      status.textContent = translations[currentLanguage].listening;
    };

    recognition.onresult = event => {
      const transcript = event.results[0][0].transcript;

      status.textContent =
        `${translations[currentLanguage].heard}: ${transcript}`;

      handleQuestion(transcript);
    };

    recognition.onerror = event => {
      resetMic();

      if (event.error !== "aborted") {
        status.textContent =
          `Voice input issue: ${event.error}. Please type instead.`;
      }
    };

    recognition.onend = () => {
      resetMic();

      // Preserve the transcript or any error message.
      if (
        status.textContent === translations[currentLanguage].listening
      ) {
        status.textContent = translations[currentLanguage].ready;
      }
    };
  }

  micButton.addEventListener("click", () => {
    const voice = window.speechSynthesis;

    // If the chatbot is speaking, stop it.
    if (voice && (voice.speaking || voice.pending)) {
      voice.cancel();

      if (isListening && recognition) {
        recognition.abort();
      }

      resetMic();
      status.textContent = translations[currentLanguage].ready;
      return;
    }

    // If the microphone is listening, stop and discard recording.
    if (isListening && recognition) {
      recognition.abort();
      resetMic();
      status.textContent = translations[currentLanguage].ready;
      return;
    }

    if (!recognition) {
      status.textContent =
        translations[currentLanguage].notSupported;
      return;
    }

    // Otherwise, start listening.
    try {
      recognition.lang = currentLanguage;
      recognition.start();

      isListening = true;
      micButton.classList.add("listening");
      micButton.setAttribute("aria-pressed", "true");
      status.textContent = translations[currentLanguage].listening;
    } catch (error) {
      resetMic();
      status.textContent =
        "Microphone is busy. Please try again.";
    }
  });
}

function createCropPlan(event) {
  event.preventDefault();
  const crop = $("#cropChoice").value;
  const season = $("#seasonChoice").value;
  const soil = $("#soilChoice").value;
  const location = $("#farmLocation").value.trim() || "your area";
  const box = $("#cropPlan");
  box.innerHTML = "";
  const heading = document.createElement("strong");
  heading.textContent = `${crop} – ${season} demo plan`;
  const details = document.createElement("p");
  details.textContent = `Location: ${location}. Soil entered: ${soil}. Next steps: confirm local sowing dates, get a soil test, select certified seed, plan irrigation based on soil moisture and local rainfall, and monitor the crop regularly. Ask a local agriculture expert for district-specific recommendations.`;
  box.append(heading, details);
  box.classList.remove("hidden");
}

$("#cropForm").addEventListener("submit", createCropPlan);

async function loadMarket() {
  const container = $("#marketTable");
  try {
    const response = await fetch("/api/market");
    const data = await response.json();
    container.innerHTML = "";
    data.prices.forEach(item => {
      const card = document.createElement("article");
      card.className = "price-card";
      card.innerHTML = `<span class="price-change">${item.change}</span><span class="crop-name">${item.crop} · ${item.market}</span><strong>₹${item.price.toLocaleString("en-IN")}</strong><small>per ${item.unit} · sample only</small>`;
      container.appendChild(card);
    });
  } catch (error) {
    container.textContent = "Could not load sample market data. Please refresh.";
  }
}

$("#decisionButton").addEventListener("click", () => {
  const crop = $("#decisionCrop").value;
  const box = $("#decisionResult");
  box.textContent = `For ${crop}: do not decide from this demo alone. Compare today's verified mandi prices, crop quality, transport cost, storage cost and your immediate cash needs. If storage is unsafe or costly, delaying sale may increase risk. This prototype does not forecast future prices.`;
  box.classList.remove("hidden");
});

async function loadListings() {
  const container = $("#listingContainer");
  try {
    const response = await fetch("/api/listings");
    const data = await response.json();
    container.innerHTML = "";
    data.listings.forEach(item => {
      const card = document.createElement("article");
      card.className = "listing-item";
      const title = document.createElement("strong");
      title.textContent = `${item.crop} · ${item.quantity}`;
      const meta = document.createElement("p");
      meta.textContent = `${item.quality} quality · ${item.location}`;
      const price = document.createElement("p");
      price.className = "price";
      price.textContent = item.price;
      const contact = document.createElement("button");
      contact.className = "suggestion";
      contact.textContent = "Send buyer inquiry (demo)";
      contact.addEventListener("click", () => alert(`Demo inquiry sent for ${item.crop}. No real message was sent.`));
      card.append(title, meta, price, contact);
      container.appendChild(card);
    });
  } catch (error) {
    container.textContent = "Could not load listings. Please refresh.";
  }
}

$("#listingForm").addEventListener("submit", async event => {
  event.preventDefault();
  const payload = {
    crop: $("#listingCrop").value,
    quantity: $("#listingQuantity").value,
    quality: $("#listingQuality").value,
    location: $("#listingLocation").value,
    price: $("#listingPrice").value
  };
  try {
    const response = await fetch("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not add listing");
    $("#listingMessage").textContent = result.message;
    $("#listingForm").reset();
    await loadListings();
  } catch (error) {
    $("#listingMessage").textContent = error.message;
  }
});

async function checkServer() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json();
    console.log("Server status:", data.status);
  } catch (error) {
    console.error("Server health check failed:", error);
  }
}

setupVoice();
loadMarket();
loadListings();
checkServer();
