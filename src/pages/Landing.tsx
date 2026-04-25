import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Eye, AlertTriangle, Network, ShieldCheck, LineChart, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import valoraLogo from "@/assets/valora-logo.png";

const problems = [
  {
    icon: Eye,
    title: "Fragmented visibility",
    body: "Leadership rarely sees the full picture across departments. Status lives in slides, inboxes, and isolated tools.",
  },
  {
    icon: AlertTriangle,
    title: "Risks surface too late",
    body: "Scope drift, budget pressure and timeline erosion are usually discovered when it is already expensive to fix.",
  },
  {
    icon: Network,
    title: "Silos block coordination",
    body: "Large public initiatives span multiple departments, but ownership, dependencies and updates are not connected.",
  },
];

const capabilities = [
  {
    icon: Building2,
    title: "Cross-department initiatives",
    body: "One shared view of large projects, ownership, contributing departments and current status.",
  },
  {
    icon: AlertTriangle,
    title: "Early risk signals",
    body: "Explainable indicators for budget pressure, timeline erosion, scope drift and update silence.",
  },
  {
    icon: LineChart,
    title: "Decision intelligence",
    body: "Aggregated KPIs, what-changed signals and trends — built for executive review, not operational micromanagement.",
  },
  {
    icon: ShieldCheck,
    title: "Public-sector grade",
    body: "Role-based access, full audit trail and tenant isolation aligned with EU public-sector expectations.",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate("/app");
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="border-b border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={valoraLogo} alt="VALORA" className="h-8 w-8" />
            <span className="font-serif text-xl tracking-tight">VALORA</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate("/auth")}>Sign in</Button>
            <Button onClick={() => navigate("/auth")}>
              Get access <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl"
        >
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6">
            Decision intelligence for the public sector
          </span>
          <h1 className="font-serif text-5xl md:text-6xl leading-[1.05] tracking-tight mb-6">
            See across departments.
            <br />
            <span className="text-primary">Catch risks early.</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-2xl">
            VALORA is a decision-intelligence layer for municipal leadership. It connects large public
            initiatives across departments and surfaces risks before they become incidents — without
            replacing the systems your teams already use.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={() => navigate("/auth")}>
              Enter the platform <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => {
              document.getElementById("problem")?.scrollIntoView({ behavior: "smooth" });
            }}>
              What it solves
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Problem */}
      <section id="problem" className="border-t border-border/60 bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="font-serif text-3xl md:text-4xl tracking-tight mb-4">
              The problem VALORA addresses
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Municipalities run dozens of large initiatives at once. Leadership needs an honest,
              consolidated picture — not another operational tool.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {problems.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                      <p.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{p.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{p.body}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <h2 className="font-serif text-3xl md:text-4xl tracking-tight mb-4">
            What VALORA does
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            A focused set of capabilities built around two outcomes: cross-department visibility and
            earlier risk detection.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {capabilities.map((c) => (
            <Card key={c.title}>
              <CardContent className="p-6 flex gap-4">
                <div className="shrink-0 w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <c.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1.5">{c.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.body}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Boundaries */}
      <section className="border-t border-border/60 bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-10">
          <div>
            <h3 className="font-serif text-2xl mb-4">VALORA is</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>• A leadership view across departments and initiatives</li>
              <li>• An early-warning layer for risks and silent updates</li>
              <li>• An auditable record of decisions and changes</li>
            </ul>
          </div>
          <div>
            <h3 className="font-serif text-2xl mb-4">VALORA is not</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>• A replacement for operational project tools</li>
              <li>• A surveillance system for individual employees</li>
              <li>• An "AI does everything" black box</li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="font-serif text-3xl md:text-4xl tracking-tight mb-4">
          Built for municipalities that take trust seriously.
        </h2>
        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
          Sign in to explore the platform with a synthetic municipal dataset.
        </p>
        <Button size="lg" onClick={() => navigate("/auth")}>
          Enter VALORA <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </section>

      <footer className="border-t border-border/60">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} VALORA</span>
          <span>Decision intelligence · Public sector</span>
        </div>
      </footer>
    </div>
  );
}
