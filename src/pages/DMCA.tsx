import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DMCA = () => {
  return (
    <>
      <Helmet>
        <title>DMCA Policy | All-in-One Tools Website</title>
        <meta name="description" content="DMCA Copyright Policy for All-in-One Tools Website. Learn how to report copyright infringement." />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-4xl font-bold mb-4">DMCA Copyright Policy</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        </div>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Digital Millennium Copyright Act Notice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              All-in-One Tools Website respects the intellectual property rights of others and expects its users to do the same. In accordance with the Digital Millennium Copyright Act of 1998 (DMCA), we will respond expeditiously to claims of copyright infringement committed using our website.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Filing a DMCA Notice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              If you believe that your copyrighted work has been copied in a way that constitutes copyright infringement and is accessible on this website, you may notify us by providing our copyright agent with the following information in writing:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>An electronic or physical signature of the person authorized to act on behalf of the owner of the copyright interest</li>
              <li>A description of the copyrighted work that you claim has been infringed</li>
              <li>A description of where the material that you claim is infringing is located on our website</li>
              <li>Your address, telephone number, and email address</li>
              <li>A statement by you that you have a good faith belief that the disputed use is not authorized by the copyright owner, its agent, or the law</li>
              <li>A statement by you, made under penalty of perjury, that the above information in your notice is accurate and that you are the copyright owner or authorized to act on the copyright owner's behalf</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Counter-Notice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              If you believe that your content that was removed (or to which access was disabled) is not infringing, or that you have the authorization from the copyright owner, the copyright owner's agent, or pursuant to the law, to post and use the content, you may send a counter-notice containing the following information:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Your physical or electronic signature</li>
              <li>Identification of the content that has been removed or to which access has been disabled and the location at which the content appeared before it was removed or disabled</li>
              <li>A statement that you have a good faith belief that the content was removed or disabled as a result of mistake or misidentification</li>
              <li>Your name, address, telephone number, and email address</li>
              <li>A statement that you consent to the jurisdiction of the federal court and that you will accept service of process from the person who provided notification of the alleged infringement</li>
            </ul>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Repeat Infringer Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              In accordance with the DMCA and other applicable law, we have adopted a policy of terminating, in appropriate circumstances and at our sole discretion, users who are deemed to be repeat infringers.
            </p>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Please send all DMCA notices and counter-notices through our Contact Us page. Please note that you may be liable for damages (including costs and attorneys' fees) if you materially misrepresent that content is infringing your copyright.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default DMCA;
