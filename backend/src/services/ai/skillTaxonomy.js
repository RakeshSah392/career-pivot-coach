/**
 * skillTaxonomy.js
 *
 * Curated dictionary of skills across domains with synonyms and categorization.
 * Enables local, high-precision keyword-in-context extraction with deterministic fallback.
 */

export const SKILL_TAXONOMY = [
  // ── Languages
  {
    name: "JavaScript",
    category: "Languages",
    patterns: [/\bjavascript\b/i, /\bJS\b/, /\bes6\+?\b/i],
  },
  {
    name: "TypeScript",
    category: "Languages",
    patterns: [/\btypescript\b/i, /\bTS\b/],
  },
  {
    name: "Python",
    category: "Languages",
    patterns: [/\bpython\b/i, /\bPython3?\b/],
  },
  {
    name: "Java",
    category: "Languages",
    patterns: [/\bjava\b/i],
  },
  {
    name: "Go",
    category: "Languages",
    patterns: [
      /\bgolang\b/i,
      /\bGo\s+(?:language|lang|developer|engineer|backend|API|APIs|microservices|fiber|gin|routines?)\b/,
      /(?:^|[,/|(\s])Go(?=[,/|)\s]|$)/,
    ],
  },
  {
    name: "C++",
    category: "Languages",
    patterns: [/\bc\+\+\b/i, /\bcpp\b/i],
  },
  {
    name: "SQL",
    category: "Languages",
    patterns: [/\bsql\b/i, /\bstructured query language\b/i],
  },

  // ── Backend & Frameworks
  {
    name: "Node.js",
    category: "Backend",
    patterns: [/\bnode\.?js\b/i, /\bnodejs\b/i, /\bnode\b/i],
  },
  {
    name: "Express.js",
    category: "Backend",
    patterns: [/\bexpress\.?js\b/i, /\bexpress\b/i],
  },
  {
    name: "NestJS",
    category: "Backend",
    patterns: [/\bnest\.?js\b/i, /\bnestjs\b/i],
  },
  {
    name: "FastAPI",
    category: "Backend",
    patterns: [/\bfastapi\b/i],
  },
  {
    name: "Django",
    category: "Backend",
    patterns: [/\bdjango\b/i],
  },
  {
    name: "Spring Boot",
    category: "Backend",
    patterns: [/\bspring boot\b/i, /\bspring\b/i],
  },
  {
    name: "REST APIs",
    category: "Backend",
    patterns: [
      /\brest(?:ful)?\s*(?:api|apis|services|endpoints?|web\s+services?)\b/i,
      /\bREST\b/,
    ],
  },
  {
    name: "GraphQL",
    category: "Backend",
    patterns: [/\bgraphql\b/i],
  },

  // ── Frontend
  {
    name: "React",
    category: "Frontend",
    patterns: [/\breact\.?js\b/i, /\breact\b/i, /\breactjs\b/i],
  },
  {
    name: "Next.js",
    category: "Frontend",
    patterns: [/\bnext\.?js\b/i, /\bnextjs\b/i],
  },
  {
    name: "Vue.js",
    category: "Frontend",
    patterns: [/\bvue\.?js\b/i, /\bvue\b/i, /\bvuejs\b/i],
  },
  {
    name: "Angular",
    category: "Frontend",
    patterns: [/\bangular\b/i],
  },
  {
    name: "HTML5/CSS3",
    category: "Frontend",
    patterns: [/\bhtml5?\b/i, /\bcss3?\b/i, /\btailwind(?:\s*css)?\b/i],
  },

  // ── Databases
  {
    name: "MongoDB",
    category: "Databases",
    patterns: [/\bmongodb\b/i, /\bmongo\b/i, /\bmongoose\b/i],
  },
  {
    name: "PostgreSQL",
    category: "Databases",
    patterns: [/\bpostgresql\b/i, /\bpostgres\b/i],
  },
  {
    name: "MySQL",
    category: "Databases",
    patterns: [/\bmysql\b/i],
  },
  {
    name: "Redis",
    category: "Databases",
    patterns: [/\bredis\b/i],
  },
  {
    name: "Kafka",
    category: "Databases",
    patterns: [/\bkafka\b/i, /\bapache kafka\b/i],
  },

  // ── Cloud & Infrastructure
  {
    name: "AWS",
    category: "Cloud & DevOps",
    patterns: [/\baws\b/i, /\bamazon web services\b/i, /\bec2\b/i, /\bs3\b/i, /\blambda\b/i],
  },
  {
    name: "GCP",
    category: "Cloud & DevOps",
    patterns: [/\bgcp\b/i, /\bgoogle cloud(?: platform)?\b/i],
  },
  {
    name: "Azure",
    category: "Cloud & DevOps",
    patterns: [/\bazure\b/i, /\bmicrosoft azure\b/i],
  },
  {
    name: "Docker",
    category: "Cloud & DevOps",
    patterns: [/\bdocker\b/i, /\bcontainers?\b/i, /\bcontainerization\b/i],
  },
  {
    name: "Kubernetes",
    category: "Cloud & DevOps",
    patterns: [/\bkubernetes\b/i, /\bk8s\b/i],
  },
  {
    name: "CI/CD",
    category: "Cloud & DevOps",
    patterns: [/\bci[\/\-]cd\b/i, /\bcontinuous integration\b/i, /\bgithub actions\b/i, /\bgitlab ci\b/i, /\bjenkins\b/i],
  },
  {
    name: "Terraform",
    category: "Cloud & DevOps",
    patterns: [/\bterraform\b/i, /\biac\b/i, /\binfrastructure as code\b/i],
  },

  // ── System Architecture & Engineering
  {
    name: "Microservices",
    category: "Architecture",
    patterns: [/\bmicroservices?\b/i, /\bmicroservice architecture\b/i],
  },
  {
    name: "System Design",
    category: "Architecture",
    patterns: [/\bsystem design\b/i, /\bdistributed systems?\b/i, /\bhigh availability\b/i, /\bscalability\b/i],
  },
  {
    name: "Testing & QA",
    category: "Engineering Practices",
    patterns: [/\bunit test(?:ing|s)?\b/i, /\bjest\b/i, /\bmocha\b/i, /\btdd\b/i, /\bcypress\b/i, /\bintegration testing\b/i],
  },
  {
    name: "Git",
    category: "Engineering Practices",
    patterns: [/\bgit\b/i, /\bgithub\b/i, /\bgitlab\b/i, /\bversion control\b/i],
  },

  // ── Leadership & Collaboration
  {
    name: "Agile/Scrum",
    category: "Methodology",
    patterns: [/\bagile\b/i, /\bscrum\b/i, /\bkanban\b/i, /\bsprints?\b/i],
  },
  {
    name: "Team Leadership",
    category: "Leadership",
    patterns: [/\btech lead\b/i, /\bteam lead\b/i, /\bmentoring\b/i, /\bcode reviews?\b/i, /\bleadership\b/i],
  },
  {
    name: "Machine Learning / AI",
    category: "AI & Data",
    patterns: [/\bmachine learning\b/i, /\bdeep learning\b/i, /\bartificial intelligence\b/i, /\bml\b/i, /\bllms?\b/i, /\bgenerative ai\b/i, /\bgen\s*ai\b/i],
  },

  // ── AI Agents & LLM Engineering
  {
    name: "AI Agents",
    category: "AI & Data",
    patterns: [/\bai agents?\b/i, /\bagentic\b/i, /\bmulti[- ]agent\b/i, /\bfunction calling\b/i, /\btool calling\b/i, /\bmcp\b/i],
  },
  {
    name: "RAG",
    category: "AI & Data",
    patterns: [/\brag\b/i, /\bretrieval[- ]augmented generation\b/i, /\bvector search\b/i, /\bsemantic search\b/i],
  },
  {
    name: "Vector Databases",
    category: "AI & Data",
    patterns: [/\bvector\s*(?:db|database|store)s?\b/i, /\bpinecone\b/i, /\bweaviate\b/i, /\bchroma(?:db)?\b/i, /\bqdrant\b/i, /\bpgvector\b/i, /\bfaiss\b/i],
  },
  {
    name: "LangChain / LangGraph",
    category: "AI & Data",
    patterns: [/\blangchain\b/i, /\blanggraph\b/i, /\bllamaindex\b/i, /\bcrewai\b/i, /\bautogen\b/i],
  },
  {
    name: "Prompt Engineering & Evals",
    category: "AI & Data",
    patterns: [/\bprompt engineering\b/i, /\bllm evals?\b/i, /\bevaluations?\b/i, /\bguardrails?\b/i, /\blangsmith\b/i],
  },
  {
    name: "PyTorch / TensorFlow",
    category: "AI & Data",
    patterns: [/\bpytorch\b/i, /\btensorflow\b/i, /\bhugging\s*face\b/i, /\btransformers\b/i],
  },

  // ── QA / SDET / Test Automation
  {
    name: "Playwright",
    category: "QA & Automation",
    patterns: [/\bplaywright\b/i],
  },
  {
    name: "Selenium",
    category: "QA & Automation",
    patterns: [/\bselenium\b/i, /\bwebdriver\b/i],
  },
  {
    name: "API Testing",
    category: "QA & Automation",
    patterns: [/\bapi testing\b/i, /\bpostman\b/i, /\brest[- ]?assured\b/i, /\bsupertest\b/i, /\bcontract testing\b/i],
  },
  {
    name: "Performance Testing",
    category: "QA & Automation",
    patterns: [/\bperformance testing\b/i, /\bload testing\b/i, /\bk6\b/i, /\bjmeter\b/i, /\bgatling\b/i, /\blocomot|locust\b/i],
  },
  {
    name: "Mobile Testing (Appium)",
    category: "QA & Automation",
    patterns: [/\bappium\b/i, /\bmobile testing\b/i, /\bdetox\b/i, /\bespresso\b/i, /\bxcuitest\b/i],
  },
  {
    name: "Test Strategy & QA Processes",
    category: "QA & Automation",
    patterns: [/\btest strategy\b/i, /\btest plan(?:ning|s)?\b/i, /\bregression testing\b/i, /\bsdet\b/i, /\bquality assurance\b/i, /\bqa automation\b/i, /\bmanual testing\b/i, /\bshift[- ]left\b/i],
  },

  // ── Modern Frontend
  {
    name: "State Management (Redux/Zustand)",
    category: "Frontend",
    patterns: [/\bredux\b/i, /\bzustand\b/i, /\btanstack query\b/i, /\breact query\b/i, /\brecoil\b/i],
  },
  {
    name: "Web Accessibility (a11y)",
    category: "Frontend",
    patterns: [/\baccessibility\b/i, /\ba11y\b/i, /\bwcag\b/i, /\baria\b/i],
  },
  {
    name: "Build Tools (Vite/Webpack)",
    category: "Frontend",
    patterns: [/\bvite\b/i, /\bwebpack\b/i, /\brollup\b/i, /\besbuild\b/i],
  },

  // ── Observability & Cloud DevOps
  {
    name: "Observability (Prometheus/Grafana)",
    category: "Cloud & DevOps",
    patterns: [/\bprometheus\b/i, /\bgrafana\b/i, /\bopentelemetry\b/i, /\bdatadog\b/i, /\bobservability\b/i, /\bdistributed tracing\b/i],
  },
  {
    name: "Helm / GitOps",
    category: "Cloud & DevOps",
    patterns: [/\bhelm\b/i, /\bargocd\b/i, /\bgitops\b/i, /\bfluxcd\b/i],
  },
  {
    name: "Linux & Shell Scripting",
    category: "Cloud & DevOps",
    patterns: [/\blinux\b/i, /\bbash\b/i, /\bshell script(?:ing)?\b/i, /\bunix\b/i],
  },
  {
    name: "Security & Auth (OAuth/JWT)",
    category: "Security",
    patterns: [/\boauth\b/i, /\bjwt\b/i, /\boid[c]?\b/i, /\brbac\b/i, /\bowasp\b/i, /\bdevsecops\b/i, /\biam\b/i],
  },

  // ── Data Engineering
  {
    name: "Data Pipelines & ETL",
    category: "AI & Data",
    patterns: [/\betl\b/i, /\bairflow\b/i, /\bdbt\b/i, /\bspark\b/i, /\bdata pipelines?\b/i, /\bsnowflake\b/i, /\bbigquery\b/i],
  },
  {
    name: "WebSockets & Real-Time",
    category: "Backend",
    patterns: [/\bwebsockets?\b/i, /\bsocket\.?io\b/i, /\bsse\b/i, /\bserver[- ]sent events\b/i, /\bgrpc\b/i],
  },
  {
    name: "Rust",
    category: "Languages",
    patterns: [/\brust\b/i],
  },
  {
    name: "C# / .NET",
    category: "Languages",
    patterns: [/\bc#\b/i, /\.net\b/i, /\basp\.net\b/i],
  },
];

