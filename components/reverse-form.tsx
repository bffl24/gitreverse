"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/button";
import { CardFrame } from "@/components/card-frame";
import { LoadingState } from "@/components/loading-state";
import { PromptResult } from "@/components/prompt-result";
import { getProviderOption, PROVIDER_OPTIONS, type ClientProvider } from "@/lib/provider-options";

type ApiResult = {
  owner: string;
  repo: string;
  prompt: string;
  provider: string;
};

type ApiError = {
  error?: {
    code: string;
    message: string;
  };
};

export function ReverseForm() {
  const [repoUrl, setRepoUrl] = useState("");
  const [focus, setFocus] = useState("");
  const [mode, setMode] = useState<"quick" | "manual">("quick");
  const [provider, setProvider] = useState<ClientProvider>("openrouter");
  const [model, setModel] = useState("google/gemini-2.5-pro");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const providerOption = getProviderOption(provider);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const endpoint = mode === "manual" ? "/api/custom-reverse" : "/api/reverse";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl,
          focus,
          provider: mode === "quick" ? provider : undefined,
          model: mode === "quick" ? model : undefined,
          apiKey: mode === "quick" && apiKey.trim() ? apiKey.trim() : undefined,
        }),
      });

      const data = (await response.json()) as ApiResult & ApiError;
      if (!response.ok) throw new Error(data.error?.message ?? "GitReverse could not generate a prompt.");

      setResult(data);
      saveHistory(data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "GitReverse could not generate a prompt.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-6">
      <CardFrame>
        <form onSubmit={onSubmit} className="grid gap-5 p-5 md:p-6">
          <div className="grid gap-2">
            <label htmlFor="repoUrl" className="font-mono text-sm font-black">
              Repository
            </label>
            <input
              id="repoUrl"
              value={repoUrl}
              onChange={(event) => setRepoUrl(event.target.value)}
              placeholder="owner/repo"
              className="w-full max-w-full border-[3px] border-zinc-900 bg-[#fff4da] px-4 py-4 font-mono text-lg outline-none focus:bg-white"
              required
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="mode" className="font-mono text-sm font-black">
              Mode
            </label>
            <div className="grid grid-cols-2 border-[3px] border-zinc-900 font-mono text-sm font-black">
              <button
                type="button"
                onClick={() => setMode("quick")}
                className={`px-4 py-3 ${mode === "quick" ? "bg-[#d31611] text-white" : "bg-[#FFFDF8]"}`}
              >
                Quick
              </button>
              <button
                type="button"
                onClick={() => setMode("manual")}
                className={`border-l-[3px] border-zinc-900 px-4 py-3 ${mode === "manual" ? "bg-[#d31611] text-white" : "bg-[#FFFDF8]"}`}
              >
                Manual
              </button>
            </div>
            <p className="text-sm font-semibold">
              {mode === "quick"
                ? "Quick generates a balanced reconstruction prompt automatically."
                : "Manual adds a custom focus like backend only, UI clone, or database schema."}
            </p>
          </div>

          {mode === "manual" ? (
            <textarea
              value={focus}
              onChange={(event) => setFocus(event.target.value)}
              placeholder="Custom focus"
              className="min-h-28 w-full max-w-full resize-y border-[3px] border-zinc-900 bg-[#fff4da] px-4 py-3 font-mono outline-none focus:bg-white"
            />
          ) : null}

          <details className="group border-[3px] border-zinc-900 bg-[#FFFDF8]">
            <summary className="cursor-pointer list-none px-4 py-3 font-mono text-sm font-black transition hover:bg-[#ffc480]">
              Advanced API settings
            </summary>
            <div className="grid gap-4 border-t-[3px] border-zinc-900 p-4 md:grid-cols-3">
              <div className="grid min-w-0 gap-2">
                <label htmlFor="provider" className="font-mono text-sm font-black">
                  Provider
                </label>
                <select
                  id="provider"
                  value={provider}
                  onChange={(event) => {
                    const nextProvider = event.target.value as ClientProvider;
                    const nextOption = getProviderOption(nextProvider);
                    setProvider(nextProvider);
                    setModel(nextOption.models[0].value);
                    setApiKey("");
                  }}
                  className="w-full max-w-full border-[3px] border-zinc-900 bg-[#fff4da] px-3 py-3 font-mono text-sm font-black"
                  disabled={mode === "manual"}
                >
                  {PROVIDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid min-w-0 gap-2">
                <label htmlFor="model" className="font-mono text-sm font-black">
                  Model
                </label>
                <select
                  id="model"
                  value={model}
                  onChange={(event) => setModel(event.target.value)}
                  className="w-full max-w-full border-[3px] border-zinc-900 bg-[#fff4da] px-3 py-3 font-mono text-sm font-black"
                  disabled={mode === "manual"}
                >
                  {providerOption.models.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} - {option.note}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid min-w-0 gap-2">
                <label htmlFor="apiKey" className="font-mono text-sm font-black">
                  Key
                </label>
                <input
                  id="apiKey"
                  type="password"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder={`${providerOption.keyPrefix}...`}
                  autoComplete="off"
                  className="w-full max-w-full border-[3px] border-zinc-900 bg-[#fff4da] px-3 py-3 font-mono outline-none focus:bg-white"
                  disabled={mode === "manual"}
                />
              </div>

              <div className="md:col-span-3">
                <a
                  href={providerOption.keyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full max-w-full items-center justify-center border-[3px] border-zinc-900 bg-[#FFFDF8] px-4 py-3 text-center font-mono text-sm font-black transition hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#ffc480] md:w-auto"
                >
                  Get {providerOption.label} key
                </a>
              </div>
            </div>
          </details>

          <div className="grid gap-4 md:grid-cols-[minmax(180px,260px)_1fr] md:items-center">
            <Button type="submit" disabled={loading} className="h-14 w-full text-base md:text-lg">
              Generate Prompt
            </Button>
            {loading ? <LoadingState /> : null}
          </div>
        </form>
      </CardFrame>

      {error ? <div className="border-[3px] border-zinc-900 bg-[#fff4da] p-4 font-mono text-sm font-bold">{error}</div> : null}
      {result ? <PromptResult prompt={result.prompt} /> : null}
    </section>
  );
}

function saveHistory(result: ApiResult) {
  const key = "gitreverse-history";
  const current = JSON.parse(window.localStorage.getItem(key) ?? "[]") as ApiResult[];
  const next = [
    result,
    ...current.filter((item) => `${item.owner}/${item.repo}` !== `${result.owner}/${result.repo}`),
  ].slice(0, 20);
  window.localStorage.setItem(key, JSON.stringify(next));
}
