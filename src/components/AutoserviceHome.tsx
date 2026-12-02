"use client";

import { useMemo, useState } from "react";
import type { ServiceItem, SiteContentMap } from "@/data/default-content";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { BrandsMarquee } from "@/components/BrandsMarquee";
import { FeaturedServicesCarousel } from "@/components/FeaturedServicesCarousel";
import { EditorialFeatures } from "@/components/EditorialFeatures";
import {
  ServiceCatalog,
  VEHICLE_CLASSES,
  type VehicleClassOption,
} from "@/components/ServiceCatalog";
import { ProcessSection } from "@/components/ProcessSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { BookingSection } from "@/components/BookingSection";
import { Footer } from "@/components/Footer";
import { AiAssistantWidget } from "@/components/AiAssistantWidget";

interface AutoserviceHomeProps {
  content: SiteContentMap;
  services: ServiceItem[];
}

export function AutoserviceHome({ content, services }: AutoserviceHomeProps) {
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);
  const [vehicleClass, setVehicleClass] = useState<VehicleClassOption>(
    VEHICLE_CLASSES[0],
  );

  const selectedServices = useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds],
  );

  function handleToggleService(id: number) {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleProceedToBooking() {
    const el = document.getElementById("booking");
    el?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <SmoothScrollProvider>
      <div className="flex min-h-[100dvh] flex-col bg-[#EDEBE6] text-[#111315]">
        <Header brandName={content.brand_name} phone={content.phone} />
        <main className="flex-1">
          <HeroSection content={content} />
          <BrandsMarquee />
          <FeaturedServicesCarousel
            services={services}
            selectedIds={selectedServiceIds}
            onToggleService={handleToggleService}
          />
          <EditorialFeatures content={content} />
          <ServiceCatalog
            services={services}
            selectedIds={selectedServiceIds}
            vehicleClass={vehicleClass}
            onChangeVehicleClass={setVehicleClass}
            onToggleService={handleToggleService}
            onClearSelected={() => setSelectedServiceIds([])}
            onProceedToBooking={handleProceedToBooking}
          />
          <ProcessSection />
          <ReviewsSection />
          <BookingSection
            content={content}
            selectedServices={selectedServices}
            vehicleClassLabel={vehicleClass.label}
            priceMultiplier={vehicleClass.multiplier}
          />
        </main>
        <Footer content={content} />
        <AiAssistantWidget />
      </div>
    </SmoothScrollProvider>
  );
}
