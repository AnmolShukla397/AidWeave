import {percent} from "./format.mjs";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Root, Field, Dialog, Empty, Footer, num } from "./Kit.jsx";
import { Brand, download } from "./UI.jsx";
import {
  AccountBar,
  DeleteDialog,
  NoteDialog,
  fileText,
  jsonDownload,
} from "./Common.jsx";
import { allocate, sample, csv, brief } from "../lib/engine.mjs";
import "./base.css";
import "./common.css";
import "./style.css";
const config = {
  id: "aidweave",
  name: "AidWeave",
  tagline: "Put the missing supply in view.",
  signupTitle: "A place to prepare.",
  loginTitle: "Return to your exercise.",
  saved: "Exercise saved.",
  source: "https://developers.google.com/optimization/flow/mincostflow",
  dataNote:
    "A direct-route min-cost maximum-flow exercise with user-defined priority tiers. It omits vehicles, travel time, real road access, field verification and multi-resource needs. This is not a live dispatch system.",
};
function Network({ report, selected, onSelect, hero = false }) {
  const r = report,
    height = Math.max(
      410,
      Math.max(r.stock.length, r.requests.length) * 90 + 80,
    ),
    pos = {};
  r.stock.forEach(
    (d, i) =>
      (pos[d.id] = [
        110,
        70 + (i * (height - 170)) / Math.max(1, r.stock.length - 1),
      ]),
  );
  r.requests.forEach(
    (c, i) =>
      (pos[c.id] = [
        710,
        70 + (i * (height - 170)) / Math.max(1, r.requests.length - 1),
      ]),
  );
  return (
    <div className={"network " + (hero ? "network-hero" : "")} data-ui>
      <svg
        viewBox={`0 0 920 ${height}`}
        role="img"
        aria-label={`Allocation network: ${r.delivered} of ${r.totalDemand} ${r.config.unit} delivered. Route controls follow below.`}
      >
        <text x="48" y="27" className="graph-meta">
          Available stock
        </text>
        <text x="650" y="27" className="graph-meta">
          Requested supply
        </text>
        {r.routes.map((l) => {
          const [a, b] = pos[l.from],
            [c, d] = pos[l.to];
          return (
            <g
              key={l.id}
              className={
                "route " +
                (selected === l.id ? "route-selected " : "") +
                (l.blocked ? "blocked" : l.allocated ? "active" : "unused")
              }
            >
              <path
                d={`M ${a + 58} ${b} C 360 ${b}, 450 ${d}, ${c - 35} ${d}`}
                fill="none"
                strokeWidth={
                  l.blocked ? 2 : Math.max(2, Math.sqrt(l.allocated) * 0.5)
                }
                className="route-line"
              />
              {onSelect && (
                <path
                  d={`M ${a + 58} ${b} C 360 ${b}, 450 ${d}, ${c - 35} ${d}`}
                  className="route-hit"
                  onClick={() => onSelect(l.id)}
                  aria-hidden="true"
                />
              )}
            </g>
          );
        })}
        {r.stock.map((d) => {
          const [x, y] = pos[d.id];
          return (
            <g key={d.id} transform={`translate(${x},${y})`}>
              <path d="M-60-29H36L60-5V29H-60Z" className="depot-shape" />
              <text x="0" y="5" textAnchor="middle" className="node-amount">
                {num(d.remaining)}
              </text>
              <text x="-60" y="54" className="node-label">
                {d.name}
              </text>
              <text x="-60" y="73" className="graph-meta">
                {d.used} / {d.supply} allocated
              </text>
            </g>
          );
        })}
        {r.requests.map((c) => {
          const [x, y] = pos[c.id];
          return (
            <g key={c.id} transform={`translate(${x},${y})`}>
              <circle
                r="27"
                className={"center-shape " + (c.unmet ? "has-gap" : "")}
              />
              <text y="5" textAnchor="middle" className="node-amount">
                {c.fulfilled}
              </text>
              <text x="44" y="-5" className="node-label">
                {c.name}
              </text>
              <text x="44" y="17" className="graph-meta">
                {c.demand} requested · tier {c.priority}
              </text>
              <text
                x="44"
                y="37"
                className={c.unmet ? "unmet-label" : "graph-meta"}
              >
                {c.unmet ? c.unmet + " unmet" : "Request covered"}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
function Landing({ onDemo, onLogin, onSignup, busy }) {
  const [blocked, setBlocked] = useState(false);
  const input = sample();
  input.links[0].blocked = blocked;
  const r = allocate(input);
  return (
    <>
      <header className="public-nav">
        <Brand config={config} />
        <nav>
          <a href="#method">The method</a>
          <button onClick={onLogin}>Sign in</button>
          <button onClick={onSignup}>Create account</button>
        </nav>
      </header>
      <main id="main">
        <section className="atlas-hero">
          <div className="hero-copy">
            <h1>
              Every kit.
              <br />A clear route.
            </h1>
            <p>
              Plan a supply exercise. See which requests can be met, which
              routes constrain them, and where the gaps remain.
            </p>
            <div className="hero-actions">
              <button
                className="primary route-button"
                disabled={busy}
                onClick={onDemo}
              >
                Explore a supply exercise <span aria-hidden="true">↗</span>
              </button>
            </div>
            <p className="caption">A working example. No sign-up needed.</p>
          </div>
          <div className="atlas-art">
            <div className="atlas-heading">
              <span>Readiness exercise / invented data</span>
              <strong aria-live="polite">
                {r.delivered} / {r.totalDemand} kits
              </strong>
            </div>
            <Network report={r} hero />
            <div className="atlas-controls">
              <button
                aria-pressed={blocked}
                onClick={() => setBlocked(!blocked)}
              >
                {blocked ? "Reopen" : "Block"} North → Ridge
              </button>
              <span role="status">
                {r.unmet} kits unmet{" "}
                {blocked ? "with this route blocked" : "across the network"}.
              </span>
            </div>
          </div>
        </section>
        <section id="method" className="allocation-method">
          <div>
            <h2>
              Stock is finite.
              <br />
              So are the routes.
            </h2>
            <p>
              A route can be open and still carry too little. AidWeave brings
              those limits into the same picture.
            </p>
          </div>
          <div className="method-ledger">
            <article>
              <span>Stock → requests</span>
              <h3>Start with what is available.</h3>
              <p>
                Enter depot stock, center requests and the capacity of each
                direct connection. The plan never allocates a kit twice.
              </p>
            </article>
            <article>
              <span>Priority → distance</span>
              <h3>Make the trade-off explicit.</h3>
              <p>
                Maximize delivered units first. Then fill tier 1, then tier 2,
                before minimizing distance across the remaining choices.
              </p>
            </article>
            <article>
              <span>Assumptions → review</span>
              <h3>Take the evidence with you.</h3>
              <p>
                Download the route ledger and exercise brief. Keep unmet
                requests visible for a human review.
              </p>
            </article>
          </div>
        </section>
        <section className="exercise-close">
          <h2>
            Make every
            <br />
            route count.
          </h2>
          <div>
            <p>
              For classroom exercises, community preparedness and logistics
              prototypes. Entered routes are assumptions, not live road
              conditions.
            </p>
            <button className="primary" onClick={onSignup}>
              Build your own exercise <span aria-hidden="true">↗</span>
            </button>
          </div>
        </section>
      </main>
      <Footer config={config} />
    </>
  );
}
function Editor({ record, ws, onClose, onSaved }) {
  const [input, setInput] = useState(() =>
      structuredClone(record?.input || sample()),
    ),
    [title, setTitle] = useState(record?.title || "New supply exercise"),
    [tab, setTab] = useState("depots"),
    [error, setError] = useState("");
  const update = (type, i, key, value) =>
    setInput((s) => ({
      ...s,
      [type]: s[type].map((v, j) => (j === i ? { ...v, [key]: value } : v)),
    }));
  const remove = (type, i) =>
    setInput((s) => {
      const id = s[type][i].id;
      return {
        ...s,
        [type]: s[type].filter((_, j) => j !== i),
        ...(type === "links"
          ? {}
          : { links: s.links.filter((l) => l.from !== id && l.to !== id) }),
      };
    });
  function add() {
    const id = "n" + crypto.randomUUID().slice(0, 8);
    setInput((s) => ({
      ...s,
      [tab]: [
        ...s[tab],
        tab === "depots"
          ? { id, name: "New depot", supply: 0 }
          : tab === "centers"
            ? { id, name: "New center", demand: 0, priority: 2 }
            : {
                id,
                from: s.depots[0]?.id || "",
                to: s.centers[0]?.id || "",
                capacity: 0,
                distanceKm: 0,
                blocked: false,
              },
      ],
    }));
  }
  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      allocate(input);
      const saved = record
        ? await ws.act(record, "calculate", { input })
        : await ws.create({ title, input });
      if (saved) {
        onSaved(saved);
        onClose();
      }
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <Dialog
      title={record ? "Edit supply exercise" : "New supply exercise"}
      onClose={onClose}
      className="wide-dialog"
    >
      <form onSubmit={submit}>
        {!record && (
          <Field label="Exercise title">
            <input
              required
              maxLength="100"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
        )}
        <div className="import-row">
          <Field label="Supply unit">
            <input
              required
              maxLength="80"
              value={input.unit}
              onChange={(e) => setInput({ ...input, unit: e.target.value })}
            />
          </Field>
          <Field label="Import exercise JSON">
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                try {
                  const data = JSON.parse(await fileText(e.target.files[0]));
                  const value = data.input || data;
                  allocate(value);
                  setInput(value);
                  setError("");
                } catch (e) {
                  setError(e.message);
                }
                e.target.value = "";
              }}
            />
          </Field>
        </div>
        <div
          className="editor-tabs"
          role="group"
          aria-label="Exercise sections"
        >
          {[
            ["depots", "Depots"],
            ["centers", "Requests"],
            ["links", "Routes"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
            >
              {label} <span>{input[key].length}</span>
            </button>
          ))}
        </div>
        <div className="edit-rows">
          {input[tab].map((item, i) => (
            <div key={item.id} className={"edit-row edit-" + tab}>
              {tab !== "links" ? (
                <>
                  <Field
                    label={
                      (tab === "depots" ? "Depot" : "Center") +
                      " " +
                      (i + 1) +
                      " name"
                    }
                  >
                    <input
                      required
                      maxLength="80"
                      value={item.name}
                      onChange={(e) => update(tab, i, "name", e.target.value)}
                    />
                  </Field>
                  <Field
                    label={
                      (tab === "depots" ? "Stock" : "Demand") + " " + (i + 1)
                    }
                  >
                    <input
                      type="number"
                      required
                      min="0"
                      max="10000"
                      step="1"
                      value={tab === "depots" ? item.supply : item.demand}
                      onChange={(e) =>
                        update(
                          tab,
                          i,
                          tab === "depots" ? "supply" : "demand",
                          Number(e.target.value),
                        )
                      }
                    />
                  </Field>
                  {tab === "centers" && (
                    <Field label={"Priority " + (i + 1)}>
                      <select
                        value={item.priority}
                        onChange={(e) =>
                          update(tab, i, "priority", Number(e.target.value))
                        }
                      >
                        {[1, 2, 3].map((n) => (
                          <option key={n} value={n}>
                            Tier {n}
                          </option>
                        ))}
                      </select>
                    </Field>
                  )}
                </>
              ) : (
                <>
                  <Field label={"Route " + (i + 1) + " depot"}>
                    <select
                      value={item.from}
                      onChange={(e) => update(tab, i, "from", e.target.value)}
                    >
                      {input.depots.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={"Route " + (i + 1) + " center"}>
                    <select
                      value={item.to}
                      onChange={(e) => update(tab, i, "to", e.target.value)}
                    >
                      {input.centers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={"Capacity " + (i + 1)}>
                    <input
                      type="number"
                      required
                      min="0"
                      max="10000"
                      value={item.capacity}
                      onChange={(e) =>
                        update(tab, i, "capacity", Number(e.target.value))
                      }
                    />
                  </Field>
                  <Field label={"Distance km " + (i + 1)}>
                    <input
                      type="number"
                      required
                      min="0"
                      max="1000"
                      step="1"
                      value={item.distanceKm}
                      onChange={(e) =>
                        update(tab, i, "distanceKm", Number(e.target.value))
                      }
                    />
                  </Field>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={item.blocked}
                      onChange={(e) =>
                        update(tab, i, "blocked", e.target.checked)
                      }
                    />
                    Blocked
                  </label>
                </>
              )}
              <button
                type="button"
                className="text-action danger"
                aria-label={
                  "Remove " +
                  (tab === "links" ? "route" : item.name) +
                  " " +
                  (i + 1)
                }
                onClick={() => remove(tab, i)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={add}
          disabled={
            input[tab].length >=
            (tab === "depots" ? 10 : tab === "centers" ? 15 : 60)
          }
        >
          Add{" "}
          {tab === "depots" ? "depot" : tab === "centers" ? "request" : "route"}
        </button>
        <p className="caption">
          One supply type per exercise. At most 10,000 total units on either
          side. Priorities are entered assumptions. Removing a depot or center
          also removes its routes.
        </p>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary" disabled={ws.busy}>
            {ws.busy ? "Calculating…" : "Calculate and save"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
function RouteSwitch({ route, record, ws }) {
  const [checked, setChecked] = useState(route.blocked),
    [pending, setPending] = useState(false);
  useEffect(() => setChecked(route.blocked), [route.blocked]);
  return (
    <label className="check">
      <input
        aria-label={"Block route " + route.id}
        type="checkbox"
        disabled={ws.busy || pending}
        checked={checked}
        onChange={async (e) => {
          const next = e.target.checked;
          setChecked(next);
          setPending(true);
          const input = structuredClone(record.input);
          input.links.find((l) => l.id === route.id).blocked = next;
          const saved = await ws.act(record, "calculate", { input });
          if (!saved) setChecked(route.blocked);
          setPending(false);
        }}
      />
      Blocked
    </label>
  );
}
function Workspace({ ws }) {
  const [id, setId] = useState(null),
    [modal, setModal] = useState(null),
    [selected, setSelected] = useState("nr");
  const record = ws.records.find((r) => r.id === id) || ws.records[0],
    r = record?.report;
  const link = r?.routes.find((l) => l.id === selected) || r?.routes[0];
  return (
    <>
      <AccountBar config={config} ws={ws}>
        <span>Preparedness desk</span>
        {record && (
          <select
            aria-label="Saved exercises"
            value={record.id}
            onChange={(e) => setId(e.target.value)}
          >
            {ws.records.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
        )}
      </AccountBar>
      <main id="main" className="workspace atlas-work">
        <div className="work-title">
          <div>
            <h1>{record?.title || "Supply exercises"}</h1>
            <p>
              {r
                ? `${num(r.unmet)} ${r.config.unit} remain unmet. Review the constraints before making a plan.`
                : "Save a plan with depot stock, center requests and direct routes."}
            </p>
          </div>
          <div className="actions">
            {record && (
              <button onClick={() => setModal("edit")}>Edit inputs</button>
            )}
            <button className="primary" onClick={() => setModal("new")}>
              New exercise
            </button>
          </div>
        </div>
        {!record ? (
          <Empty
            title="What can your network deliver?"
            label="Create an exercise"
            onAction={() => setModal("new")}
          >
            Start with your own assumptions, or adapt the invented example in
            the editor.
          </Empty>
        ) : (
          <>
            <div className="allocation-desk">
              <section className="network-panel">
                <div className="panel-title">
                  <h2>Supply network</h2>
                  <span>
                    {r.stock.length} depots · {r.requests.length} centers
                  </span>
                </div>
                <Network
                  report={r}
                  selected={link?.id}
                  onSelect={setSelected}
                />
                <div className="graph-key">
                  <span>
                    <i className="key-line" />
                    Allocated route
                  </span>
                  <span>
                    <i className="key-line blocked" />
                    Blocked route
                  </span>
                  <span>Diagram, not a geographic map.</span>
                </div>
              </section>
              <aside className="request-index">
                <div className="coverage-readout">
                  <strong>
                    {percent(r.coverage)}
                    <small>%</small>
                  </strong>
                  <span>of requested {r.config.unit} allocated</span>
                  <p>
                    {num(r.delivered)} delivered / {num(r.totalDemand)}{" "}
                    requested
                  </p>
                </div>
                <h2>Unmet requests</h2>
                {r.requests.map((c) => (
                  <div className="request-entry" key={c.id}>
                    <div>
                      <strong>{c.name}</strong>
                      <span>
                        Tier {c.priority} · {c.fulfilled} of {c.demand} covered
                      </span>
                    </div>
                    <b className={c.unmet ? "gap-number" : ""}>
                      {c.unmet}
                      <small>unmet</small>
                    </b>
                  </div>
                ))}
                <p className="caption">
                  Priority is supplied by you. The engine does not infer need or
                  vulnerability.
                </p>
              </aside>
            </div>
            <section className="route-ledger">
              <div className="panel-title">
                <h2>Route constraints</h2>
                <p>
                  Select a route to inspect it. Block a connection to
                  recalculate.
                </p>
              </div>
              <div className="routes-layout">
                <div className="route-list">
                  {r.routes.map((l) => (
                    <button
                      key={l.id}
                      aria-pressed={link?.id === l.id}
                      onClick={() => setSelected(l.id)}
                    >
                      <span>
                        {r.stock.find((d) => d.id === l.from).name} <em>→</em>{" "}
                        {r.requests.find((c) => c.id === l.to).name}
                      </span>
                      <strong>
                        {l.allocated} / {l.capacity}{" "}
                        <small>{l.blocked ? "blocked" : r.config.unit}</small>
                      </strong>
                    </button>
                  ))}
                </div>
                {link && (
                  <div className="route-detail" key={record.id + link.id}>
                    <h3>
                      {r.stock.find((d) => d.id === link.from).name} →{" "}
                      {r.requests.find((c) => c.id === link.to).name}
                    </h3>
                    <dl>
                      <div>
                        <dt>Allocated</dt>
                        <dd>
                          {link.allocated} {r.config.unit}
                        </dd>
                      </div>
                      <div>
                        <dt>Route limit</dt>
                        <dd>
                          {link.capacity} {r.config.unit}
                        </dd>
                      </div>
                      <div>
                        <dt>Entered distance</dt>
                        <dd>{link.distanceKm} km</dd>
                      </div>
                    </dl>
                    <RouteSwitch route={link} record={record} ws={ws} />
                    <p className="caption">
                      A blocked route carries zero. Distances are user-entered,
                      with no travel-time calculation.
                    </p>
                  </div>
                )}
              </div>
            </section>
            <div className="plan-tools">
              <div>
                <h2>Exercise evidence</h2>
                <p className="caption">{record.note || r.method}</p>
              </div>
              <div className="actions">
                <button
                  onClick={() =>
                    download(csv(r), "aidweave-routes.csv", "text/csv")
                  }
                >
                  Route CSV
                </button>
                <button
                  onClick={() =>
                    download(brief(r), "aidweave-brief.md", "text/markdown")
                  }
                >
                  Exercise brief
                </button>
                <button
                  onClick={() =>
                    jsonDownload(
                      { title: record.title, input: record.input },
                      "aidweave-input.json",
                    )
                  }
                >
                  Input JSON
                </button>
                <button onClick={() => setModal("note")}>Add note</button>
                <button
                  className="text-action danger"
                  onClick={() => setModal("delete")}
                >
                  Delete
                </button>
              </div>
            </div>
            <p className="workspace-footnote">
              Maximum delivery → tier 1 → tier 2 → distance. Direct-route
              exercise only. No vehicles, live road data or automatic dispatch.
            </p>
          </>
        )}
      </main>
      {(modal === "new" || modal === "edit") && (
        <Editor
          key={modal + record?.id}
          record={modal === "edit" ? record : null}
          ws={ws}
          onClose={() => setModal(null)}
          onSaved={(r) => setId(r.id)}
        />
      )}{" "}
      {modal === "note" && (
        <NoteDialog record={record} ws={ws} onClose={() => setModal(null)} />
      )}{" "}
      {modal === "delete" && (
        <DeleteDialog record={record} ws={ws} onClose={() => setModal(null)} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <Root config={config} landing={Landing}>
    {(ws) => <Workspace ws={ws} />}
  </Root>,
);
