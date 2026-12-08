const tradePrices = {
    iphone17promax:{
        name:"iPhone 17 Pro Max",
        memories:{
            "256":{good:[92800,105000],low:[88000,95000]},
            "512":{good:[103200,113000],low:[98000,106000]},
            "1024":{good:[111800,128000],low:[108000,117000]},
            "2048":{good:[141000,153000],low:[141000,153000]},
        }
    },
    iphone17pro:{
        name:"iPhone 17 Pro",
        memories:{
            "256":{good:[87000,99000],low:[78000,87000]},
            "512":{good:[97500,105000],low:[97000,98000]},
            "1024":{good:[111800,119100],low:[102300,117000]},
        }
    },
    iphone17:{
        name:"iPhone 17",
        memories:{
            "256":{good:[69000,74000],low:[69000,69000]},
            "512":{good:[70000,74300],low:[70000,70000]},
        }
    },
    iphone16promax:{
        name:"iPhone 16 Pro Max",
        memories:{
            "256":{good:[69000,78500],low:[67000,72000]},
            "512":{good:[76000,86000],low:[76000,78000]},
            "1024":{good:[80000,96000],low:[80000,85000]},
        }
    },
    iphone16pro:{
        name:"iPhone 16 Pro",
        memories:{
            "128":{good:[63000,66000],low:[63000,65000]},
            "256":{good:[68000,71000],low:[68000,70000]},
            "512":{good:[72000,77000],low:[72000,74000]},
            "1024":{good:[73800,78300],low:[73000,75000]},
        }
    },
    iphone16plus:{
        name:"iPhone 16 Plus",
        memories:{
            "256":{good:[61000,62000],low:[61000,61000]},
            "512":{good:[64300,68100],low:[64300,64300]},
            "128":{good:[52900,55900],low:[52900,52900]},
        }
    },
    iphone16:{
        name:"iPhone 16",
        memories:{
            "128":{good:[47200,54000],low:[45000,48000]},
            "256":{good:[62000,62000],low:[62000,62000]},
            "512":{good:[52900,55900],low:[52900,52900]},
        }
    },
    iphone15promax:{
        name:"iPhone 15 Pro Max",
        memories:{
            "256":{good:[56000,61000],low:[56000,58000]},
            "512":{good:[64000,64000],low:[64000,64000]},
            "1024":{good:[64300,68100],low:[63800,63800]},
        }
    },
    iphone15pro:{
        name:"iPhone 15 Pro",
        memories:{
            "128":{good:[49000,56000],low:[49000,52000]},
            "256":{good:[55000,62000],low:[52000,56000]},
            "512":{good:[56700,61000],low:[56000,59000]},
            "1024":{good:[61400,65100],low:[58900,61000]},
        }
    },
    iphone15plus:{
        name:"iPhone 15 Plus",
        memories:{
            "128":{good:[40500,42600],low:[40500,40500]},
            "256":{good:[45300,47700],low:[44300,44300]},
            "512":{good:[50000,52800],low:[50000,50000]},
        }
    },
    iphone15:{
        name:"iPhone 15",
        memories:{
            "128":{good:[40500,42600],low:[40500,40500]},
            "256":{good:[45300,47700],low:[45300,45300]},
            "512":{good:[50000,52800],low:[50000,50000]},
        }
    },
    iphone14promax:{
        name:"iPhone 14 Pro Max",
        memories:{
            "128":{good:[41300,43700],low:[41300,41300]},
            "256":{good:[43200,45800],low:[43200,43200]},
            "512":{good:[46000,48800],low:[46000,46000]},
            "1024":{good:[47900,50900],low:[47900,47900]},
        }
    },
    iphone14pro:{
        name:"iPhone 14 Pro",
        memories:{
            "128":{good:[39400,41700],low:[39400,39400]},
            "256":{good:[41300,43700],low:[40800,40800]},
            "512":{good:[43200,45800],low:[43200,43200]},
            "1024":{good:[45100,47800],low:[45100,45100]},
        }
    },
    iphone14plus:{
        name:"iPhone 14 Plus",
        memories:{
            "128":{good:[28900,30500],low:[28900,28900]},
            "256":{good:[33700,35600],low:[33700,33700]},
            "512":{good:[36500,38600],low:[36500,36500]},
        }
    },
    iphone14:{
        name:"iPhone 14",
        memories:{
            "128":{good:[27000,28400],low:[25000,25000]},
            "256":{good:[31800,33500],low:[31800,31800]},
            "512":{good:[34600,36600],low:[34100,34100]},
        }
    },
    iphone13promax:{
        name:"iPhone 13 Pro Max",
        memories:{
            "128":{good:[37000,38000],low:[31000,33000]},
            "256":{good:[36000,41000],low:[31000,36000]},
            "512":{good:[38000,50000],low:[38000,38000]},
            "1024":{good:[44000,44000],low:[44000,44000]},
        }
    },
    iphone13pro:{
        name:"iPhone 13 Pro",
        memories:{
            "128":{good:[30000,30000],low:[27000,30000]},
            "256":{good:[34000,34000],low:[30000,34000]},
            "512":{good:[36500,38600],low:[36500,36500]},
            "1024":{good:[39400,41700],low:[39400,39400]},
        }
    },
    iphone13:{
        name:"iPhone 13",
        memories:{
            "128":{good:[26000,26000],low:[23000,26000]},
            "256":{good:[30000,30000],low:[30000,30000]},
            "512":{good:[34000,34000],low:[34000,34000]},
        }
    },
    iphone13mini:{
        name:"iPhone 13 mini",
        memories:{
            "128":{good:[26000,28000],low:[26000,26000]},
            "256":{good:[28000,28000],low:[28000,28000]},
        }
    },
    iphone12promax:{
        name:"iPhone 12 Pro Max",
        memories:{
            "128":{good:[22300,23300],low:[20300,20300]},
            "256":{good:[24200,25400],low:[22200,22200]},
            "512":{good:[26100,27400],low:[26100,26100]},
        }
    },
    iphone12pro:{
        name:"iPhone 12 Pro",
        memories:{
            "128":{good:[20400,21300],low:[18400,18400]},
            "256":{good:[22300,23300],low:[20300,20300]},
            "512":{good:[25100,26400],low:[25100,25100]},
        }
    },
    iphone12:{
        name:"iPhone 12",
        memories:{
            "64":{good:[17500,18200],low:[17500,17500]},
            "128":{good:[20400,21300],low:[18400,20000]},
            "256":{good:[23200,24400],low:[23200,23200]},
        }
    },
    iphone12mini:{
        name:"iPhone 12 mini",
        memories:{
            "64":{good:[16000,16000],low:[16000,16000]},
            "128":{good:[27000,27000],low:[24000,27000]},
            "256":{good:[30000,30000],low:[30000,30000]},
        }
    },
    iphone11promax:{
        name:"iPhone 11 Pro Max",
        memories:{
            "64":{good:[16000,16000],low:[16000,16000]},
            "256":{good:[18000,18000],low:[18000,18000]},
            "512":{good:[19000,19000],low:[19000,19000]},
        }
    },
    iphone11pro:{
        name:"iPhone 11 Pro",
        memories:{
            "64":{good:[16000,16000],low:[16000,16000]},
            "256":{good:[20000,20000],low:[20000,20000]},
            "512":{good:[19000,19000],low:[19000,19000]},
        }
    },
    iphone11:{
        name:"iPhone 11",
        memories:{
            "64":{good:[7600,8200],low:[7600,7600]},
            "128":{good:[8600,9200],low:[8600,8600]},
            "256":{good:[9500,10200],low:[9500,9500]},
            "512":{good:[10000,10000],low:[10000,10000]},
        }
    },
};


/* =========================================================
   РАСЧЁТ: логика калькулятора (источник прайса — таблица tradePrices выше)
========================================================= */

const ALL_MEMORIES = ["64", "128", "256", "512", "1024", "2048"];

const MEMORY_ADJUSTMENTS = {
  "64": -9000,
  "128": -5000,
  "256": 0,
  "512": 7000,
  "1024": 18000,
  "2048": 30000
};

function formatMemory(memory) {
  if (memory === "1024") return "1 ТБ";
  if (memory === "2048") return "2 ТБ";
  return memory + " ГБ";
}

function getMemoryData(modelData, targetMemory) {
  if (modelData.memories[targetMemory]) {
    return { data: modelData.memories[targetMemory], estimated: false };
  }
  const knownMemories = Object.keys(modelData.memories).map(Number).sort((a, b) => a - b);
  const target = Number(targetMemory);
  let nearest = knownMemories[0];
  let nearestDistance = Math.abs(target - nearest);
  knownMemories.forEach((memory) => {
    const distance = Math.abs(target - memory);
    if (distance < nearestDistance) {
      nearest = memory;
      nearestDistance = distance;
    }
  });
  const nearestKey = String(nearest);
  const nearestData = modelData.memories[nearestKey];
  const difference =
    (MEMORY_ADJUSTMENTS[targetMemory] || 0) - (MEMORY_ADJUSTMENTS[nearestKey] || 0);

  return {
    data: {
      good: [
        Math.max(0, nearestData.good[0] + difference),
        Math.max(0, nearestData.good[1] + difference)
      ],
      low: [
        Math.max(0, nearestData.low[0] + difference),
        Math.max(0, nearestData.low[1] + difference)
      ]
    },
    estimated: true
  };
}

function getDeduction(model, sim) {
  const oldIphones = [
    "iphone11", "iphone11pro", "iphone11promax",
    "iphone12", "iphone12mini", "iphone12pro", "iphone12promax",
    "iphone13", "iphone13mini", "iphone13pro", "iphone13promax",
    "iphone14", "iphone14plus", "iphone14pro", "iphone14promax"
  ];
  const newIphones = [
    "iphone15", "iphone15plus", "iphone15pro", "iphone15promax",
    "iphone16", "iphone16plus", "iphone16pro", "iphone16promax",
    "iphone17", "iphone17pro", "iphone17promax"
  ];
  if (oldIphones.includes(model)) {
    if (sim === "sim_esim") return 8000;
    if (sim === "esim_only") return 10000;
  }
  if (newIphones.includes(model)) {
    if (sim === "sim_esim") return 12000;
    if (sim === "esim_only") return 15000;
  }
  return 0;
}

(function () {
  "use strict";

  function initCalculator(root) {
    var modelSel = root.querySelector("[data-trade-model]");
    var memSel = root.querySelector("[data-trade-memory]");
    var batSel = root.querySelector("[data-trade-battery]");
    var simSel = root.querySelector("[data-trade-sim]");
    var boxSel = root.querySelector("[data-trade-box]");
    var priceEl = root.querySelector("[data-trade-price]");
    var detailsEl = root.querySelector("[data-trade-details]");
    var outEl = root.querySelector("[data-trade-out]");
    var tgLink = root.querySelector("[data-trade-telegram]");
    if (!modelSel || !priceEl) return;

    Object.keys(tradePrices).forEach(function (key) {
      var o = document.createElement("option");
      o.value = key;
      o.textContent = tradePrices[key].name;
      modelSel.appendChild(o);
    });

    function updateMemories() {
      var model = modelSel.value;
      memSel.innerHTML = '<option value="">Выберите память</option>';
      if (!model || !tradePrices[model]) return;
      ALL_MEMORIES.forEach(function (memory) {
        var o = document.createElement("option");
        o.value = memory;
        var real = Boolean(tradePrices[model].memories[memory]);
        o.textContent = real ? formatMemory(memory) : formatMemory(memory) + " • расчёт";
        memSel.appendChild(o);
      });
    }
    modelSel.addEventListener("change", updateMemories);

    function calculate() {
      var model = modelSel.value;
      var memory = memSel.value;
      var battery = batSel.value;
      var sim = simSel.value;
      var box = boxSel.value;

      if (!model || !memory || !battery || !sim || !box) {
        priceEl.textContent = "—";
        detailsEl.textContent = "Заполните все поля — расчёт появится сразу.";
        if (outEl) outEl.classList.remove("active");
        return;
      }

      var modelData = tradePrices[model];
      if (!modelData) return;

      var memoryResult = getMemoryData(modelData, memory);
      var priceRange = battery === "85plus"
        ? [memoryResult.data.good[0], memoryResult.data.good[1]]
        : [memoryResult.data.low[0], memoryResult.data.low[1]];

      var isSpecialIphone11 =
        model === "iphone11" && (memory === "64" || memory === "128" ||
                                 memory === "256" || memory === "512");

      var deduction = 0;
      if (!isSpecialIphone11) {
        deduction = getDeduction(model, sim);
        priceRange = [
          Math.max(0, priceRange[0] - deduction),
          Math.max(0, priceRange[1] - deduction)
        ];
      }
      if (priceRange[0] > priceRange[1]) priceRange.reverse();

      var fmtMin = priceRange[0].toLocaleString("ru-RU");
      var fmtMax = priceRange[1].toLocaleString("ru-RU");

      priceEl.textContent =
        priceRange[0] === priceRange[1]
          ? fmtMin + " ₽"
          : fmtMin + "–" + fmtMax + " ₽";

      var batteryText = battery === "85plus" ? "АКБ 85%+" : "АКБ ниже 85%";
      var simText = sim === "sim_esim" ? "SIM + eSIM" : "только eSIM";
      var boxText = box === "yes" ? "коробка есть" : "без коробки";

      var note = [];
      if (memoryResult.estimated) note.push("память — расчётная цена");
      if (isSpecialIphone11) note.push("специальная цена iPhone 11");

      detailsEl.textContent =
        modelData.name + " • " + formatMemory(memory) + " • " + batteryText +
        " • " + simText + " • " + boxText + (note.length ? " • " + note.join(" • ") : "");

      if (tgLink) {
        var msg =
          "Здравствуйте! Хочу оценить телефон.\n\n" +
          "Модель: " + modelData.name + "\n" +
          "Память: " + formatMemory(memory) + "\n" +
          "АКБ: " + batteryText + "\n" +
          "SIM/eSIM: " + simText + "\n" +
          "Коробка: " + boxText + "\n\n" +
          "Ориентировочная цена на сайте: " + priceEl.textContent +
          "\n\nГотов отправить фото телефона для точной оценки.";
        tgLink.href = "https://t.me/DV_STORE_ORDER?text=" + encodeURIComponent(msg);
      }
      if (outEl) outEl.classList.add("active");
    }

    root.querySelectorAll("select").forEach(function (el) {
      el.addEventListener("change", calculate);
    });
    var btn = root.querySelector("[data-trade-calc]");
    if (btn) btn.addEventListener("click", calculate);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-trade-root]").forEach(initCalculator);
  });
})();
