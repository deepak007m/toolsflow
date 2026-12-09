import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { comparisonsData } from "@/data/toolsData";
import { ArrowLeftRight } from "lucide-react";

const CompareTools = () => {
  return (
    <>
      <Helmet>
        <title>Compare Tools – Side-by-Side Tool Comparisons | ToolsFlow</title>
        <meta name="description" content="Compare popular online tools side by side. Find the best tool for your needs with our detailed comparison articles." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-8 animate-in">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Compare Tools</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Not sure which tool to use? Our comparison articles help you choose the right one for your needs.
          </p>
        </div>

        <div className="grid gap-4">
          {comparisonsData.map((comparison) => (
            <Link key={comparison.slug} to={`/compare/${comparison.slug}`} className="group block">
              <Card className="card-hover border-border/50 hover:border-primary/30">
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="p-3 rounded-lg bg-secondary/10 group-hover:bg-secondary/20 transition-colors">
                    <ArrowLeftRight className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">
                      {comparison.title}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {comparison.metaDescription}
                    </CardDescription>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {comparison.intro[0]}
                    </p>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

export default CompareTools;
