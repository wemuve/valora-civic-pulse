-- Allow authenticated users to insert zones during synthetic data generation
CREATE POLICY "Authenticated users can create zones"
ON zones
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update zones
CREATE POLICY "Authenticated users can update zones"
ON zones
FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Allow authenticated users to insert anomalies 
CREATE POLICY "Authenticated users can create anomalies"
ON anomalies
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Allow authenticated users to update anomalies
CREATE POLICY "Authenticated users can update anomalies"
ON anomalies
FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Allow authenticated users to insert consumption data
CREATE POLICY "Authenticated users can create consumption data"
ON consumption_data
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);