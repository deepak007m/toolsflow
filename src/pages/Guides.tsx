import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { guidesData, toolsContent, editorialGuides } from "@/data/toolsData";
import { BookOpen, FileText } from "lucide-react";

const Guides = () => {
  return (
    <>
      <Helmet>
        <title>Guides & Tutorials – Free Online Tool Guides | ToolsFlow</title>
        <meta name="description" content="In-depth how-to guides and tutorials on image optimization, password security, PDF conversion, and more — all written by the ToolsFlow team." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-10 animate-in">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Guides & Tutorials</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            In-depth articles and step-by-step tutorials to help you get the most out of the modern web — and out of every ToolsFlow tool.
          </p>
        </div>

        {/* Featured editorial articles */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Featured Articles</h2>
          <div className="grid gap-4">
            {editorialGuides.map((article) => (
              <Link key={article.slug} to={`/guides/${article.slug}`} className="group block">
                <Card className="card-hover border-border/50 hover:border-primary/30">
                  <CardHeader className="flex flex-row items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {article.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {article.metaDescription}
                      </CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* Tool-specific guides */}
        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">Tool Guides</h2>
          <div className="grid gap-4">
            {guidesData.map((guide) => {
              const tool = toolsContent[guide.toolSlug];
              return (
                <Link key={guide.slug} to={`/guides/${guide.slug}`} className="group block">
                  <Card className="card-hover border-border/50 hover:border-primary/30">
                    <CardHeader className="flex flex-row items-center gap-4">
                      <div className="p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg group-hover:text-primary transition-colors">
                          {guide.title}
                        </CardTitle>
                        <CardDescription className="mt-1">
                          {guide.metaDescription}
                        </CardDescription>
                        {tool && (
                          <p className="text-xs text-primary mt-2">Related tool: {tool.name}</p>
                        )}
                      </div>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
};

export default Guides;
