const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Zoho SMTP
const transporter = nodemailer.createTransport({
    host: 'smtp.zoho.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.SMTP_USER || 'james@stricklandtechnology.net',
        pass: process.env.SMTP_PASS || 'rPpXS6FM0hqd'
    }
});

app.post('/submit', async (req, res) => {
    const {
        business_name, industry, city_state, address,
        phone, email, owner_name, hours,
        google_rating, review_count,
        bilingual, theme, brand_color_hex,
        existing_site, social, notes, pitch_price
    } = req.body;

    // Send email to James
    try {
        await transporter.sendMail({
            from: '"SiteForge Intake" <james@stricklandtechnology.net>',
            to: 'james@stricklandtechnology.net',
            subject: `SiteForge Intake: ${business_name} — ${city_state}`,
            html: `
                <h2 style="color:#f97316;">New SiteForge Client Intake</h2>
                <table style="border-collapse:collapse;width:100%;font-family:sans-serif;">
                    <tr><td style="padding:8px;color:#666;width:180px;"><strong>Business Name</strong></td><td style="padding:8px;">${business_name}</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Industry</strong></td><td style="padding:8px;">${industry}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>City/State</strong></td><td style="padding:8px;">${city_state}</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Address</strong></td><td style="padding:8px;">${address || '—'}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>Phone</strong></td><td style="padding:8px;">${phone}</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Email</strong></td><td style="padding:8px;">${email || '—'}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>Owner</strong></td><td style="padding:8px;">${owner_name || '—'}</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Hours</strong></td><td style="padding:8px;">${hours || '—'}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>Google Rating</strong></td><td style="padding:8px;">${google_rating || '—'} (${review_count || '—'} reviews)</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Bilingual</strong></td><td style="padding:8px;">${bilingual}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>Theme</strong></td><td style="padding:8px;">${theme}</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Brand Color</strong></td><td style="padding:8px;">${brand_color_hex || '—'}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>Existing Site</strong></td><td style="padding:8px;">${existing_site || 'None'}</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Social</strong></td><td style="padding:8px;">${social || '—'}</td></tr>
                    <tr><td style="padding:8px;color:#666;"><strong>Pitch Price</strong></td><td style="padding:8px;">$${pitch_price}/month</td></tr>
                    <tr style="background:#f9f9f9;"><td style="padding:8px;color:#666;"><strong>Notes</strong></td><td style="padding:8px;">${notes || '—'}</td></tr>
                </table>
                <hr>
                <p style="color:#888;font-size:0.875rem;">Submitted via SiteForge Intake — intake.fly.dev</p>
            `
        });
        console.log(`Intake submitted: ${business_name}`);
    } catch (err) {
        console.error('Email error:', err.message);
    }

    // Redirect to success page with summary params
    const params = new URLSearchParams({
        business: business_name,
        industry,
        city: city_state,
        phone,
        bilingual,
        theme
    });
    res.redirect(`/success?${params.toString()}`);
});

app.get('/success', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'success.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`SiteForge intake server running on port ${PORT}`);
});
