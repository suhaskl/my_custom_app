frappe.ui.form.on('Item', {
    refresh: function(frm) {
        frm.trigger('custom_item_type');
    },

    // Trigger calculation whenever any dimension or density changes
    custom_length_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom_width_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom_height_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom_diameter_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom_outer_dia_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom_inner_dia_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom__across_flats_mm: (frm) => frm.trigger('calculate_realtime_weight'),
    custom_density_kgm3: (frm) => frm.trigger('calculate_realtime_weight'),

    custom_item_type: function(frm) {
        let type = frm.doc.custom_item_type;
        
        // Hide all dimensions first
        frm.toggle_display([
            'custom_length_mm', 'custom_width_mm', 'custom_height_mm', 
            'custom_outer_dia_mm', 'custom_inner_dia_mm', 
            'custom__across_flats_mm', 'custom_diameter_mm'
        ], false);

        // Show fields based on type
        if (type === 'Block') {
            frm.toggle_display(['custom_length_mm', 'custom_width_mm', 'custom_height_mm'], true);
        } else if (type === 'Rounds' || type === 'Round') {
            frm.toggle_display(['custom_length_mm', 'custom_diameter_mm'], true);
        } else if (type === 'Tube') {
            frm.toggle_display(['custom_length_mm', 'custom_outer_dia_mm', 'custom_inner_dia_mm'], true);
        } else if (type === 'Hexagon') {
            frm.toggle_display(['custom_length_mm', 'custom__across_flats_mm'], true);
        }
        
        frm.trigger('calculate_realtime_weight');
    },

    calculate_realtime_weight: function(frm) {
        let doc = frm.doc;
        let type = doc.custom_item_type;
        let L = flt(doc.custom_length_mm);
        let dens = flt(doc.custom_density_kgm3);
        let weight = 0;

        if (!type || !dens) return;

        // Block: (L/1000 * W/1000 * H/1000 * Density)
        if (type === 'Block') {
            let W = flt(doc.custom_width_mm);
            let H = flt(doc.custom_height_mm);
            weight = (L / 1000) * (W / 1000) * (H / 1000) * dens;
        } 
        // Rounds: Volume in m3 * Density
        else if (type === 'Rounds' || type === 'Round') {
            let D = flt(doc.custom_diameter_mm);
            weight = ((Math.PI * Math.pow(D, 2) * L) / 4000000000) * dens;
        }
        // Tube: Volume in m3 * Density
        else if (type === 'Tube') {
            let OD = flt(doc.custom_outer_dia_mm);
            let ID = flt(doc.custom_inner_dia_mm);
            weight = ((Math.PI * (Math.pow(OD, 2) - Math.pow(ID, 2)) * L) / 4000000000) * dens;
        }
        // Hexagon: Volume in m3 * Density
        else if (type === 'Hexagon') {
            let AF = flt(doc.custom__across_flats_mm);
            weight = ((0.866 * Math.pow(AF, 2) * L) / 1000000000) * dens;
        }

        frm.set_value('custom_weight', weight);
    }
});
