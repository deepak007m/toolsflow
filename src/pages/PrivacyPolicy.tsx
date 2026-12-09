import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PrivacyPolicy = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | ToolsFlow</title>
        <meta name="description" content="ToolsFlow Privacy Policy. Learn how we protect your data — all processing happens locally in your browser." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: April 1, 2026</p>
        </div>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Introduction</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              At ToolsFlow, your privacy is our top priority. This Privacy Policy explains what information we collect, how we use it, and the measures we take to keep your data safe.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Local Processing — No Data Storage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              ToolsFlow is designed as a privacy-first platform. All tools — including image compression, PDF conversion, background removal, and more — process your files <strong>entirely within your browser</strong>. Your files are never uploaded to our servers, and we do not store, access, or share any user files or personal data.
            </p>
            <p>
              Once you close or refresh the page, all processed data is discarded from your browser's memory. ToolsFlow has no ability to recover or retrieve your files at any point.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Information We May Collect</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>While we do not collect personal files, we may collect minimal anonymous data to improve our services:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Technical Data:</strong> Browser type, device type, and general geographic region (via analytics)</li>
              <li><strong>Usage Data:</strong> Pages visited, tools used, and session duration</li>
            </ul>
            <p>This data is collected anonymously and cannot be used to identify individual users.</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Cookies & Third-Party Advertising</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              ToolsFlow uses cookies for basic site functionality and analytics. We also use third-party advertising services, including Google AdSense, which may use cookies to serve personalized ads based on your browsing history.
            </p>
            <p>
              You can manage or disable cookies through your browser settings. You may also opt out of personalized advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Ads Settings</a>.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Data Security</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Since ToolsFlow processes all files locally in your browser, there is no server-side data to protect. Your files remain on your device at all times. We employ HTTPS across our entire site to ensure secure communication.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Your Rights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>Because ToolsFlow does not store personal data, there is no user data to access, modify, or delete. If you have questions about your privacy, please contact us at <a href="mailto:support@toolsflow.deepakmahto.me" className="text-primary underline">support@toolsflow.deepakmahto.me</a>.</p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Changes to This Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated revision date. Continued use of ToolsFlow after changes constitutes acceptance of the revised policy.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default PrivacyPolicy;
