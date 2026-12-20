import { SmoothScrollProvider } from "@/features/marketing/SmoothScrollProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SmoothScrollProvider>
      <div className="flex min-h-screen flex-col bg-[#20242B] text-[#DDE1E6]">
        <SiteHeader />
        <main className="vt-main-content flex-1 pt-[72px]">{children}</main>
        <SiteFooter />
      </div>
    </SmoothScrollProvider>
  );
}
