import { AppShell } from "@/components/AppShell";
const base = "https://YOUR-DOMAIN.COM/v1";
export default function DocsPage() { return <AppShell title="التوثيق" eyebrow="DEVELOPER DOCUMENTATION"><div className="page-stack"><section className="panel"><div className="eyebrow">INTRODUCTION</div><h2>واجهة واحدة لمشاريعك.</h2><p className="muted">استخدم مفتاح LUNA الشخصي مع أي عميل OpenAI-compatible. المفاتيح الأصلية للمزود تبقى في الخادم ولا تظهر في طلباتك.</p><div className="code-card"><span>Base URL</span><code>{base}</code></div></section><section className="panel"><div className="eyebrow">CHAT COMPLETIONS</div><h3>cURL</h3><pre className="response-code">{`curl ${base}/chat/completions \\\n  -H "Authorization: Bearer luna_sk_YOUR_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{
    "model": "YOUR_CONFIGURED_MODEL",
    "messages": [{"role":"user","content":"Hello!"}]
  }'`}</pre><h3>Python</h3><pre className="response-code">{`from openai import OpenAI
client = OpenAI(base_url="${base}", api_key="luna_sk_YOUR_KEY")
response = client.chat.completions.create(
  model="YOUR_CONFIGURED_MODEL",
  messages=[{"role": "user", "content": "Hello!"}]
)`}</pre></section><section className="panel"><div className="eyebrow">SUPPORTED SURFACES</div><div className="table-list"><div className="table-row"><strong>/v1/chat/completions</strong><span className="pill success">POST</span><span className="muted">messages · streaming passthrough</span></div><div className="table-row"><strong>/v1/models</strong><span className="pill success">GET</span><span className="muted">configured model catalog</span></div><div className="table-row"><strong>/v1/usage</strong><span className="pill success">GET</span><span className="muted">request and token totals</span></div></div></section><div className="landing-footer">MADE BY ABOZAID</div></div></AppShell>; }
