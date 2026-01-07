import math
import frappe

def calculate_weight(doc, method):
    """
    Calculates item weight based on dimensions in mm and density in kg/m3.
    Formula: (Volume in m3) * (Density in kg/m3)
    """
    
    it = doc.custom_item_type
    # Force float to ensure accurate division
    l = float(doc.custom_length_mm or 0)
    dens = float(doc.custom_density_kgm3 or 0)
    weight = 0

    if not it or not dens:
        return

    # 1. Block: (L/1000 * W/1000 * H/1000 * Density)
    if it == "Block":
        w = float(doc.custom_width_mm or 0)
        h = float(doc.custom_height_mm or 0)
        # Result for 6300, 2000, 50, 7850: (6.3 * 2.0 * 0.05 * 7850) = 4945.5
        weight = (l / 1000.0) * (w / 1000.0) * (h / 1000.0) * dens

    # 2. Rounds: (pi * D^2 * L / 4) / 10^9 * Density
    elif it == "Rounds" or it == "Round":
        d = float(doc.custom_diameter_mm or 0)
        # Volume in mm3 divided by 1,000,000,000 to get m3
        volume_m3 = (math.pi * math.pow(d, 2) * l) / 4000000000.0
        weight = volume_m3 * dens

    # 3. Tube: (pi * (OD^2 - ID^2) * L / 4) / 10^9 * Density
    elif it == "Tube":
        od = float(doc.custom_outer_dia_mm or 0)
        id = float(doc.custom_inner_dia_mm or 0)
        volume_m3 = (math.pi * (math.pow(od, 2) - math.pow(id, 2)) * l) / 4000000000.0
        weight = volume_m3 * dens

    # 4. Hexagon: (0.866 * AF^2 * L) / 10^9 * Density
    elif it == "Hexagon":
        af = float(doc.custom__across_flats_mm or 0)
        volume_m3 = (0.866 * math.pow(af, 2) * l) / 1000000000.0
        weight = volume_m3 * dens

    # Assign final value
    doc.custom_weight = weight
