import { infoRoute } from "@/components/InfoPage";

const route = infoRoute("privacy");
export const generateMetadata = route.generateMetadata;
export default route.Page;
