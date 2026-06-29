package com.example.spareparts.service;

import com.example.spareparts.model.Category;
import com.example.spareparts.model.SparePart;
import com.example.spareparts.model.Supplier;
import com.example.spareparts.repository.CategoryRepository;
import com.example.spareparts.repository.SparePartRepository;
import com.example.spareparts.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final SupplierRepository supplierRepository;
    private final SparePartRepository sparePartRepository;

    @Autowired
    public DataInitializer(CategoryRepository categoryRepository,
                           SupplierRepository supplierRepository,
                           SparePartRepository sparePartRepository) {
        this.categoryRepository = categoryRepository;
        this.supplierRepository = supplierRepository;
        this.sparePartRepository = sparePartRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Only seed data if database is empty
        if (categoryRepository.count() == 0) {
            Category engine = categoryRepository.save(new Category(null, "Engine Components", "Pistons, spark plugs, valves, gaskets, and engine assemblies"));
            Category brakes = categoryRepository.save(new Category(null, "Brake System", "Brake pads, rotors, calipers, master cylinders, and brake fluid"));
            Category electrical = categoryRepository.save(new Category(null, "Electrical & Lighting", "Batteries, alternators, starters, headlights, and wiring harnesses"));
            Category suspension = categoryRepository.save(new Category(null, "Suspension & Steering", "Shock absorbers, struts, control arms, steering racks, and tie rods"));
            Category transmission = categoryRepository.save(new Category(null, "Transmission & Drivetrain", "Clutch kits, gearboxes, drive shafts, and differentials"));
            Category maintenance = categoryRepository.save(new Category(null, "Filters & Maintenance", "Oil filters, air filters, cabin filters, spark plugs, and wiper blades"));
            
            Supplier apex = supplierRepository.save(new Supplier(null, "Apex Auto Parts Ltd.", "John Doe", "john.doe@apexautoparts.com", "+1-555-0199", "123 Industrial Parkway, Detroit, MI"));
            Supplier euro = supplierRepository.save(new Supplier(null, "EuroDrive Spares Inc.", "Maria Rossi", "sales@eurodrivespares.com", "+44-20-7946-0958", "45 High St, Birmingham, UK"));
            Supplier nippon = supplierRepository.save(new Supplier(null, "Nippon Parts Co.", "Kenji Sato", "k.sato@nipponparts.jp", "+81-3-5555-0143", "2-1-1 Otemachi, Chiyoda-ku, Tokyo"));
            Supplier global = supplierRepository.save(new Supplier(null, "Global Filtration Corp.", "Sarah Jenkins", "sjenkins@globalfilter.com", "+1-555-0145", "789 Warehouse Rd, Houston, TX"));

            sparePartRepository.save(new SparePart(null, "ENG-SPK-NGK-01", "NGK Iridium Spark Plug", engine, nippon, "High-performance iridium spark plug for improved combustion and longevity.", "Toyota Camry 2015-2022, Honda Accord 2016-2021", new BigDecimal("12.50"), 45, 10));
            sparePartRepository.save(new SparePart(null, "BRK-PAD-BOS-05", "Bosch QuietCast Brake Pads (Front)", brakes, apex, "Premium ceramic brake pads with shims for noise-free braking.", "Ford F-150 2018-2023, Chevrolet Silverado 2019-2023", new BigDecimal("45.99"), 15, 5));
            sparePartRepository.save(new SparePart(null, "ELC-BAT-OPT-35", "Optima RedTop AGM Battery", electrical, apex, "Ultimate starting power, 800 CCA, leak-proof design.", "Universal fit for most passenger cars & light trucks", new BigDecimal("219.99"), 4, 3));
            sparePartRepository.save(new SparePart(null, "SUS-SHK-MON-12", "Monroe OESpectrum Shock Absorber", suspension, euro, "Twin-technology active valve system for passenger safety and comfort.", "BMW 3-Series (E90/E92) 2006-2013", new BigDecimal("75.00"), 8, 4));
            sparePartRepository.save(new SparePart(null, "FLT-OIL-MOB-01", "Mobil 1 Extended Performance Oil Filter", maintenance, global, "Provides long-life performance for today's longer drain intervals.", "Honda Civic 2012-2023, Toyota Corolla 2010-2022", new BigDecimal("9.99"), 80, 15));
            sparePartRepository.save(new SparePart(null, "ELC-ALT-DEN-02", "Denso Remanufactured Alternator (130A)", electrical, nippon, "High quality remanufactured alternator meeting strict OEM standards.", "Honda CR-V 2012-2016", new BigDecimal("165.50"), 2, 2));
        }
    }
}
