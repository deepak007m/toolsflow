import { Navigate, useLocation } from "react-router-dom";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { TargetPresetTool } from "@/components/TargetPresetTool";
import { targetPresetBySlugFull } from "@/data/targetPresets";

/**
 * One lazy page for every target-size preset route; the slug in the URL
 * selects the preset copy and compression target.
 */
const TargetPresetPage = () => {
  const { pathname } = useLocation();
  const slug = pathname.replace(/^\//, "").replace(/\/$/, "");
  const preset = targetPresetBySlugFull(slug);
  if (!preset) return <Navigate to="/" replace />;

  return (
    <SeoLandingPage page={preset}>
      <TargetPresetTool preset={preset} />
    </SeoLandingPage>
  );
};

export default TargetPresetPage;
