import PDFDocument from 'pdfkit';
import { logger } from '../utils/logger.js';

/**
 * PDF Export Service for Itineraries
 * Generates beautiful, printable PDF documents from itinerary data
 */
export class PDFService {
  
  /**
   * Generate PDF from itinerary data
   * @param {Object} itinerary - Itinerary object
   * @returns {Buffer} PDF buffer
   */
  static async generateItineraryPDF(itinerary) {
    try {
      logger.info(`Generating PDF for itinerary: ${itinerary.title}`);

      // Create a new PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 40,
          bottom: 40,
          left: 40,
          right: 40
        }
      });

      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        logger.info('PDF generation completed');
      });

      // Header Section
      await this._drawHeader(doc, itinerary);

      // Add some spacing
      doc.moveDown(0.5);

      // Trip Overview Section
      await this._drawTripOverview(doc, itinerary);

      // Add spacing
      doc.moveDown(1);

      // Day-by-Day Itinerary
      await this._drawDailyItinerary(doc, itinerary);

      // Footer
      await this._drawFooter(doc);

      // Finalize PDF
      doc.end();

      // Wait for PDF to be fully generated
      await new Promise(resolve => {
        doc.on('finish', resolve);
      });

      const pdfBuffer = Buffer.concat(buffers);

      logger.info(`PDF generated successfully (${Math.round(pdfBuffer.length / 1024)} KB)`);

      return pdfBuffer;
    } catch (error) {
      logger.error('PDF generation failed:', error);
      throw new Error(`Failed to generate PDF: ${error.message}`);
    }
  }

  /**
   * Draw header section with title and destination
   * @param {PDFDocument} doc - PDF document
   * @param {Object} itinerary - Itinerary object
   */
  static async _drawHeader(doc, itinerary) {
    // Set header style
    doc
      .fillColor('#2563eb') // Primary blue color
      .fontSize(28)
      .font('Helvetica-Bold')
      .text(itinerary.title, { align: 'center' });

    doc.moveDown(0.3);

    // Destination and dates
    doc
      .fillColor('#4b5563') // Gray color
      .fontSize(14)
      .font('Helvetica')
      .text(
        `${itinerary.destination.city}, ${itinerary.destination.country || ''}`,
        { align: 'center' }
      );

    doc.moveDown(0.2);

    // Date range
    const startDate = new Date(itinerary.dates.startDate).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    const endDate = new Date(itinerary.dates.endDate).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    doc.text(`${startDate} - ${endDate}`, { align: 'center' });

    // Decorative line
    doc
      .moveDown(0.5)
      .strokeColor('#2563eb')
      .lineWidth(2)
      .moveTo(40, doc.y)
      .lineTo(555, doc.y)
      .stroke();

    doc.moveDown(0.5);
  }

  /**
   * Draw trip overview section
   * @param {PDFDocument} doc - PDF document
   * @param {Object} itinerary - Itinerary object
   */
  static async _drawTripOverview(doc, itinerary) {
    doc
      .fillColor('#111827') // Dark gray
      .fontSize(18)
      .font('Helvetica-Bold')
      .text('Trip Overview', { underline: true });

    doc.moveDown(0.5);

    // Overview grid (3 columns)
    const startX = 40;
    const columnWidth = 180;
    const lineHeight = 20;

    // Column 1: Duration
    doc
      .fillColor('#374151')
      .fontSize(10)
      .font('Helvetica')
      .text('DURATION', startX, doc.y);

    doc
      .fillColor('#111827')
      .fontSize(14)
      .font('Helvetica-Bold')
      .text(`${itinerary.dates.totalDays} Days`, startX, doc.y + lineHeight);

    // Column 2: Interests
    const interestsText = itinerary.interests?.join(', ') || 'Various';
    doc
      .fillColor('#374151')
      .fontSize(10)
      .font('Helvetica')
      .text('INTERESTS', startX + columnWidth, doc.y - lineHeight);

    doc
      .fillColor('#111827')
      .fontSize(12)
      .font('Helvetica')
      .text(interestsText, startX + columnWidth, doc.y + lineHeight, {
        width: columnWidth,
        align: 'left'
      });

    // Column 3: Travel Style
    doc
      .fillColor('#374151')
      .fontSize(10)
      .font('Helvetica')
      .text('TRAVEL STYLE', startX + (columnWidth * 2), doc.y - (lineHeight * 2));

    doc
      .fillColor('#111827')
      .fontSize(14)
      .font('Helvetica-Bold')
      .text(itinerary.travelStyle?.toUpperCase() || 'MODERATE', startX + (columnWidth * 2), doc.y + lineHeight);

    doc.moveDown(1.5);
  }

  /**
   * Draw daily itinerary section
   * @param {PDFDocument} doc - PDF document
   * @param {Object} itinerary - Itinerary object
   */
  static async _drawDailyItinerary(doc, itinerary) {
    itinerary.days.forEach((day, index) => {
      if (doc.y > 700) {
        doc.addPage();
      }

      // Day header
      doc
        .fillColor('#2563eb')
        .fontSize(16)
        .font('Helvetica-Bold')
        .text(`Day ${day.dayNumber}: ${new Date(day.date).toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric'
        })}`, { underline: false });

      doc.moveDown(0.3);

      // Route info (if available)
      if (day.route) {
        doc
          .fillColor('#4b5563')
          .fontSize(10)
          .font('Helvetica')
          .text(`Route: ${day.route.distance} • ${day.route.duration}`, {
            indent: 10
          });

        doc.moveDown(0.3);
      }

      // POIs for the day
      day.pois.forEach((poi, poiIndex) => {
        if (doc.y > 750) {
          doc.addPage();
        }

        // Time slot badge
        const timeSlotColors = {
          'morning': '#fbbf24', // Amber
          'afternoon': '#3b82f6', // Blue
          'evening': '#8b5cf6' // Purple
        };

        const timeSlotColor = timeSlotColors[poi.timeSlot] || '#6b7280';

        // POI box
        const poiStartY = doc.y;
        const poiBoxWidth = 515;
        const poiBoxHeight = 80;

        // Draw time slot indicator
        doc
          .fillColor(timeSlotColor)
          .rect(40, poiStartY, 8, poiBoxHeight)
          .fill();

        // POI content area
        const contentX = 55;

        // Time slot label
        doc
          .fillColor(timeSlotColor)
          .fontSize(9)
          .font('Helvetica-Bold')
          .text(poi.timeSlot.toUpperCase(), contentX, poiStartY + 5);

        // POI name
        doc
          .fillColor('#111827')
          .fontSize(13)
          .font('Helvetica-Bold')
          .text(poi.name, contentX, poiStartY + 20, {
            width: poiBoxWidth - 15,
            align: 'left'
          });

        // Category badge
        const categoryColors = {
          'museum': '#ef4444',
          'food': '#f59e0b',
          'nature': '#10b981',
          'shopping': '#3b82f6',
          'religious': '#8b5cf6',
          'entertainment': '#ec4899',
          'attraction': '#6b7280',
          'historical': '#9333ea'
        };

        const categoryColor = categoryColors[poi.category] || '#64748b';

        doc
          .fillColor(categoryColor)
          .fontSize(8)
          .font('Helvetica-Bold')
          .text(poi.category.toUpperCase(), contentX, doc.y + 3, {
            align: 'right',
            width: 100
          });

        // Rating
        if (poi.rating > 0) {
          const stars = '★'.repeat(Math.floor(poi.rating)) + '☆'.repeat(5 - Math.floor(poi.rating));
          doc
            .fillColor('#fbbf24')
            .fontSize(9)
            .font('Helvetica')
            .text(`${stars} ${poi.rating}`, contentX, doc.y + 2);
        }

        // Address
        if (poi.address) {
          doc
            .fillColor('#4b5563')
            .fontSize(9)
            .font('Helvetica')
            .text(poi.address, contentX, doc.y + 2, {
              width: poiBoxWidth - 15,
              align: 'left'
            });
        }

        // Visit duration
        const durationText = `${poi.visitDuration || 60} min`;
        doc
          .fillColor('#6b7280')
          .fontSize(9)
          .font('Helvetica-Oblique')
          .text(durationText, contentX, doc.y + 2, {
            align: 'right',
            width: 100
          });

        // Spacing between POIs
        doc.moveDown(0.8);
      });

      // Separator between days
      if (index < itinerary.days.length - 1) {
        if (doc.y > 700) {
          doc.addPage();
        }

        doc
          .strokeColor('#e5e7eb')
          .lineWidth(1)
          .moveTo(40, doc.y)
          .lineTo(555, doc.y)
          .stroke();

        doc.moveDown(0.8);
      }
    });
  }

  /**
   * Draw footer with page numbers and metadata
   * @param {PDFDocument} doc - PDF document
   */
  static async _drawFooter(doc) {
    const pageCount = doc.bufferedPageRange().count;

    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);

      // Footer line
      doc
        .strokeColor('#e5e7eb')
        .lineWidth(1)
        .moveTo(40, 800)
        .lineTo(555, 800)
        .stroke();

      // Page number
      doc
        .fillColor('#6b7280')
        .fontSize(9)
        .font('Helvetica')
        .text(`Page ${i + 1} of ${pageCount}`, 40, 810, {
          align: 'left'
        });

      // Generated timestamp
      const timestamp = new Date().toLocaleString();
      doc.text(`Generated on ${timestamp}`, 0, 810, {
        align: 'right'
      });
    }
  }

  /**
   * Generate PDF for a single day
   * @param {Object} day - Day object
   * @param {Object} itineraryMetadata - Itinerary metadata
   * @returns {Buffer} PDF buffer
   */
  static async generateDayPDF(day, itineraryMetadata) {
    try {
      logger.info(`Generating PDF for Day ${day.dayNumber}`);

      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 40, bottom: 40, left: 40, right: 40 }
      });

      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {});

      // Header
      doc
        .fillColor('#2563eb')
        .fontSize(24)
        .font('Helvetica-Bold')
        .text(`${itineraryMetadata.title} - Day ${day.dayNumber}`, { align: 'center' });

      doc.moveDown(0.3);

      doc
        .fillColor('#4b5563')
        .fontSize(12)
        .font('Helvetica')
        .text(new Date(day.date).toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric'
        }), { align: 'center' });

      doc.moveDown(0.5);

      // Route info
      if (day.route) {
        doc
          .fillColor('#111827')
          .fontSize(14)
          .font('Helvetica-Bold')
          .text(`Route: ${day.route.distance} • ${day.route.duration}`, { align: 'center' });

        doc.moveDown(0.5);
      }

      // POIs
      day.pois.forEach((poi, index) => {
        if (doc.y > 700) {
          doc.addPage();
        }

        // POI details
        doc
          .fillColor('#111827')
          .fontSize(16)
          .font('Helvetica-Bold')
          .text(`${index + 1}. ${poi.name}`);

        doc.moveDown(0.2);

        doc
          .fillColor('#4b5563')
          .fontSize(10)
          .font('Helvetica')
          .text(`${poi.address || ''}`);

        doc.moveDown(0.2);

        if (poi.rating > 0) {
          const stars = '★'.repeat(Math.floor(poi.rating)) + '☆'.repeat(5 - Math.floor(poi.rating));
          doc
            .fillColor('#fbbf24')
            .fontSize(10)
            .font('Helvetica')
            .text(`${stars} ${poi.rating} (${poi.userRatingsTotal || 0} reviews)`);
        }

        doc.moveDown(0.2);

        doc
          .fillColor('#6b7280')
          .fontSize(10)
          .font('Helvetica-Oblique')
          .text(`Duration: ${poi.visitDuration || 60} minutes • Category: ${poi.category}`);

        doc.moveDown(0.8);
      });

      // Footer
      doc
        .fillColor('#6b7280')
        .fontSize(9)
        .font('Helvetica')
        .text(`Generated on ${new Date().toLocaleString()}`, 0, 810, { align: 'center' });

      doc.end();

      await new Promise(resolve => {
        doc.on('finish', resolve);
      });

      return Buffer.concat(buffers);
    } catch (error) {
      logger.error('Day PDF generation failed:', error);
      throw error;
    }
  }
}