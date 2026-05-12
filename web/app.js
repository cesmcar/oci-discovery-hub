const storageKey = "ociDiscoveryHub.v1";

const choices = {
  ambiente: ["Produccion", "Preproduccion", "QA", "Desarrollo", "DR", "Sandbox"],
  criticidad: ["Critica", "Alta", "Media", "Baja"],
  categoriaOci: [
    "Compute",
    "Containers & Serverless",
    "Database",
    "Storage",
    "Networking",
    "Security, Identity & Compliance",
    "Observability & Management",
    "Analytics & Data",
    "Integration",
    "AI & Machine Learning",
    "Migration & Hybrid",
    "Other / Por definir",
  ],
  serviciosOci: [
    "Compute",
    "Oracle Kubernetes Engine (OKE)",
    "Functions",
    "Autonomous AI Database",
    "Base Database Service",
    "Exadata Database Service",
    "MySQL HeatWave",
    "Object Storage",
    "Block Volume",
    "File Storage",
    "Virtual Cloud Network (VCN)",
    "Load Balancer",
    "FastConnect",
    "VPN Connect",
    "Web Application Firewall (WAF)",
    "Vault",
    "Cloud Guard",
    "Monitoring",
    "Logging",
    "Database Migration",
    "Cloud Migrations",
    "Por definir",
  ],
  siNo: ["Si", "No", "N/A", "Por definir"],
  categoriaCriterio: [
    "Arquitectura",
    "Compute",
    "Base de datos",
    "Red y conectividad",
    "Seguridad",
    "Rendimiento",
    "Alta disponibilidad",
    "Disaster Recovery",
    "Observabilidad",
    "Operaciones",
    "Costos",
    "Migracion",
    "Cumplimiento",
    "Experiencia usuario",
  ],
  prioridad: ["Must have", "Should have", "Could have", "Nice to have"],
  responsable: ["Cliente", "Oracle", "Partner", "Compartido", "Por definir"],
  resultado: ["Pendiente", "Cumple", "Cumple con observaciones", "No cumple", "No aplica"],
  estado: ["No iniciado", "En preparacion", "En ejecucion", "Pendiente evidencia", "Completado", "Bloqueado"],
  evidencia: ["Captura pantalla", "Reporte", "Log", "Dashboard", "Acta", "Documento tecnico", "Script", "Export CSV", "Otro"],
};

const defaultState = {
  corporate: {
    cliente: "",
    industria: "",
    pais: "",
    contactoEjecutivo: "",
    contactoTecnico: "",
    regionOci: "",
    objetivo: "",
    restricciones: "",
  },
  applications: [
    {
      nombre: "",
      unidad: "",
      ambiente: "Produccion",
      criticidad: "Alta",
      dueno: "",
      rto: "",
      rpo: "",
      dependencias: "",
    },
  ],
  services: [
    {
      actual: "",
      categoria: "Compute",
      destino: "Compute",
      cpu: "",
      memoria: "",
      storage: "",
      ha: "Por definir",
      dr: "Por definir",
      notas: "",
    },
  ],
  criteria: [
    {
      criterio: "",
      categoria: "Rendimiento",
      metrica: "",
      objetivo: "",
      evidencia: "Reporte",
      prioridad: "Must have",
      responsable: "Compartido",
      resultado: "Pendiente",
    },
  ],
  tests: [
    {
      caso: "",
      criterio: "",
      pasos: "",
      esperado: "",
      evidencia: "Captura pantalla",
      estado: "No iniciado",
      notas: "",
    },
  ],
};

let state = loadState();

const schemas = {
  applications: [
    ["nombre", "text"],
    ["unidad", "text"],
    ["ambiente", "select", choices.ambiente],
    ["criticidad", "select", choices.criticidad],
    ["dueno", "text"],
    ["rto", "text"],
    ["rpo", "text"],
    ["dependencias", "textarea"],
  ],
  services: [
    ["actual", "text"],
    ["categoria", "select", choices.categoriaOci],
    ["destino", "select", choices.serviciosOci],
    ["cpu", "number"],
    ["memoria", "number"],
    ["storage", "number"],
    ["ha", "select", choices.siNo],
    ["dr", "select", choices.siNo],
    ["notas", "textarea"],
  ],
  criteria: [
    ["criterio", "textarea"],
    ["categoria", "select", choices.categoriaCriterio],
    ["metrica", "text"],
    ["objetivo", "text"],
    ["evidencia", "select", choices.evidencia],
    ["prioridad", "select", choices.prioridad],
    ["responsable", "select", choices.responsable],
    ["resultado", "select", choices.resultado],
  ],
  tests: [
    ["caso", "text"],
    ["criterio", "text"],
    ["pasos", "textarea"],
    ["esperado", "textarea"],
    ["evidencia", "select", choices.evidencia],
    ["estado", "select", choices.estado],
    ["notas", "textarea"],
  ],
};

function loadState() {
  try {
    return { ...structuredClone(defaultState), ...JSON.parse(localStorage.getItem(storageKey) || "{}") };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState(show = true) {
  localStorage.setItem(storageKey, JSON.stringify(state));
  updateMetrics();
  if (show) toast("Datos guardados en este navegador.");
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  window.setTimeout(() => el.classList.remove("show"), 2200);
}

function optionHtml(options, value) {
  return options.map((item) => `<option value="${escapeHtml(item)}"${item === value ? " selected" : ""}>${escapeHtml(item)}</option>`).join("");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderTable(name) {
  const tbody = document.querySelector(`[data-table="${name}"] tbody`);
  tbody.innerHTML = "";
  state[name].forEach((row, rowIndex) => {
    const tr = document.createElement("tr");
    schemas[name].forEach(([field, type, options]) => {
      const td = document.createElement("td");
      if (type === "select") {
        td.innerHTML = `<select data-table-input="${name}" data-row="${rowIndex}" data-field="${field}">${optionHtml(options, row[field])}</select>`;
      } else if (type === "textarea") {
        td.innerHTML = `<textarea data-table-input="${name}" data-row="${rowIndex}" data-field="${field}" rows="2">${escapeHtml(row[field])}</textarea>`;
      } else {
        td.innerHTML = `<input type="${type}" data-table-input="${name}" data-row="${rowIndex}" data-field="${field}" value="${escapeHtml(row[field])}" />`;
      }
      tr.appendChild(td);
    });
    const action = document.createElement("td");
    action.className = "action-cell";
    action.innerHTML = `<button class="icon-btn" data-remove-row="${name}" data-row="${rowIndex}" type="button" title="Eliminar fila">X</button>`;
    tr.appendChild(action);
    tbody.appendChild(tr);
  });
}

function renderCorporate() {
  const form = document.querySelector('[data-form="corporate"]');
  Object.entries(state.corporate).forEach(([field, value]) => {
    const input = form.elements[field];
    if (input) input.value = value || "";
  });
}

function renderAll() {
  renderCorporate();
  Object.keys(schemas).forEach(renderTable);
  updateMetrics();
}

function updateMetrics() {
  document.getElementById("metricApps").textContent = state.applications.filter((row) => row.nombre || row.dueno).length;
  document.getElementById("metricServices").textContent = state.services.filter((row) => row.actual || row.destino).length;
  document.getElementById("metricCriteria").textContent = state.criteria.filter((row) => row.criterio || row.metrica).length;
  document.getElementById("metricTests").textContent = state.tests.filter((row) => row.caso || row.criterio).length;
}

function blankRow(name) {
  const row = {};
  schemas[name].forEach(([field, type, options]) => {
    row[field] = type === "select" ? options[0] : "";
  });
  return row;
}

function download(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function toCsv(rows) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  rows.forEach((row) => {
    lines.push(headers.map((header) => `"${String(row[header] ?? "").replaceAll('"', '""')}"`).join(","));
  });
  return lines.join("\n");
}

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.view).classList.add("active");
  });
});

document.addEventListener("input", (event) => {
  const input = event.target.closest("[data-table-input]");
  if (input) {
    const name = input.dataset.tableInput;
    state[name][Number(input.dataset.row)][input.dataset.field] = input.value;
    saveState(false);
    return;
  }

  const form = event.target.closest('[data-form="corporate"]');
  if (form && event.target.name) {
    state.corporate[event.target.name] = event.target.value;
    saveState(false);
  }
});

document.addEventListener("click", (event) => {
  const add = event.target.closest("[data-add-row]");
  if (add) {
    const name = add.dataset.addRow;
    state[name].push(blankRow(name));
    renderTable(name);
    saveState(false);
    return;
  }

  const remove = event.target.closest("[data-remove-row]");
  if (remove) {
    const name = remove.dataset.removeRow;
    if (state[name].length > 1) {
      state[name].splice(Number(remove.dataset.row), 1);
      renderTable(name);
      saveState(false);
    } else {
      state[name][0] = blankRow(name);
      renderTable(name);
      saveState(false);
    }
    return;
  }

  const exportCsv = event.target.closest("[data-export-csv]");
  if (exportCsv) {
    const name = exportCsv.dataset.exportCsv;
    download(`${name}.csv`, toCsv(state[name]), "text/csv;charset=utf-8");
  }
});

document.getElementById("saveBtn").addEventListener("click", () => saveState(true));

document.getElementById("exportJsonBtn").addEventListener("click", () => {
  download("oci-discovery-hub.json", JSON.stringify(state, null, 2), "application/json;charset=utf-8");
});

document.getElementById("generateExcelBtn").addEventListener("click", async () => {
  saveState(false);
  toast("Generando Excel...");
  const response = await fetch("/api/export/excel", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state),
  });

  if (!response.ok) {
    toast("No se pudo generar el Excel.");
    return;
  }

  const blob = await response.blob();
  const today = new Date().toISOString().slice(0, 10);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `OCI_Discovery_Hub_${today}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast("Excel generado.");
});

document.getElementById("clearBtn").addEventListener("click", () => {
  const confirmed = window.confirm("Esto borrara la captura guardada en este navegador. Deseas continuar?");
  if (!confirmed) return;
  state = structuredClone(defaultState);
  localStorage.removeItem(storageKey);
  renderAll();
  toast("Captura limpiada.");
});

renderAll();
