"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";

interface NodeRow {
  id: string;
  title: string;
  role_type: string;
  description: string;
  items_json: string;
}

export function NetworkClient() {
  const { ta } = useLang();
  const [nodes, setNodes] = useState<NodeRow[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/admin/network");
    if (res.ok) {
      const data = (await res.json()) as { nodes: NodeRow[] };
      setNodes(data.nodes);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/network")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { nodes: NodeRow[] } | null) => {
        if (active && d) setNodes(d.nodes);
      });
    return () => {
      active = false;
    };
  }, []);

  async function saveNode(node: NodeRow) {
    let items: string[] = [];
    try {
      items = JSON.parse(node.items_json) as string[];
    } catch {
      items = node.items_json
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    await fetch("/api/admin/network", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: node.id,
        title: node.title,
        roleType: node.role_type,
        description: node.description,
        items,
      }),
    });
    setMessage(`Saved conceptual node "${node.title}".`);
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#111111]">
          {ta("adminNetworkHeading")}
        </h1>
        <p className="mt-1 text-sm text-[#595959]">
          Manage conceptual discussion-model descriptions. Automated appointments and rank
          assignments are disabled by governance.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-[#087FC1]/25 bg-[#FFFFFF] p-3 text-sm text-[#0569A0]">
          {message}
        </div>
      )}

      <div className="space-y-4">
        {nodes.map((node, idx) => (
          <div
            key={node.id}
            className="rounded-2xl border border-[#111111]/8 bg-[#FFFFFF] p-5 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={node.title}
                onChange={(e) => {
                  const copy = [...nodes];
                  copy[idx] = { ...node, title: e.target.value };
                  setNodes(copy);
                }}
                className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm font-medium"
              />
              <input
                type="text"
                value={node.role_type}
                onChange={(e) => {
                  const copy = [...nodes];
                  copy[idx] = { ...node, role_type: e.target.value };
                  setNodes(copy);
                }}
                className="min-h-[44px] rounded-xl border border-[#111111]/12 bg-[#F8FAFC] px-3 text-sm"
              />
            </div>

            <textarea
              rows={2}
              value={node.description}
              onChange={(e) => {
                const copy = [...nodes];
                copy[idx] = { ...node, description: e.target.value };
                setNodes(copy);
              }}
              className="w-full rounded-xl border border-[#111111]/12 bg-[#F8FAFC] p-3 text-sm"
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#595959]">
                Conceptual status &amp; PRD disclaimer remain locked on public site.
              </span>
              <button
                type="button"
                onClick={() => saveNode(node)}
                className="min-h-[42px] rounded-full bg-[#D5FF63] px-5 text-xs font-semibold text-[#111111]"
              >
                Save Node
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
